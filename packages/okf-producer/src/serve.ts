import { createHash, timingSafeEqual } from "node:crypto";
import http from "node:http";
import { pipeline } from "node:stream/promises";
import { zipFiles } from "@okfmono/okf/zip-writer";
import { type BundleFormat, SERVICE_INTERFACE } from "@okfmono/okf-sources/service-list";
import { type Converter, ProducerError } from "./converter.ts";
import {
  type PreparedBundle,
  type ProduceOptions,
  type Production,
  contentOf,
  produce,
} from "./produce.ts";
import type { OpenedSource } from "./source.ts";

/**
 * A converter as a web service, which a viewer reads as a source of the kind
 * `service`. The list stands at `/okf/bundles`. Asking for it looks at the
 * source, and converts it anew when it changed. The address of a bundle
 * holds its version, and the versions before stay for a while, so that a
 * viewer that is fetching gets all files of one state.
 *
 * While there is nothing to deliver the answer is 503, never an empty list,
 * which would remove every bundle from the viewer.
 */

export const LIST_PATH = "/okf/bundles";

export type ServeOptions = ProduceOptions & {
  converter: Converter;
  /** Opens the source in its newest state. */
  open: () => Promise<OpenedSource>;
  format?: BundleFormat;
  /** The token every request must carry, or null for none. */
  token?: string | null;
  /** How long the list waits for a conversion before the last one answers. */
  waitMs?: number;
  /** Learns of every conversion and every failure. */
  onProduced?: (production: Production) => void;
  onError?: (error: unknown) => void;
};

/** How many versions of a bundle stay available. */
const KEPT = 3;

export type Service = {
  handle: http.RequestListener;
  /** Looks at the source now, and converts it when it changed. */
  refresh: () => Promise<void>;
};

const digest = (text: string) => createHash("sha256").update(text).digest();

export function createService(options: ServeOptions): Service {
  const { converter, format = "directory", token = null, waitMs = 5000 } = options;
  /** The bundles delivered, by id, the newest first. */
  const kept = new Map<string, PreparedBundle[]>();
  let current: { source: string; bundles: PreparedBundle[] } | null = null;
  let failure: unknown = null;
  let running: Promise<void> | null = null;

  async function look(): Promise<void> {
    const source = await options.open();
    if (current?.source === source.version) return;
    const production = await produce(converter, source, options);
    for (const b of production.bundles) {
      const before = (kept.get(b.id) ?? []).filter((k) => k.version !== b.version);
      kept.set(b.id, [b, ...before].slice(0, KEPT));
    }
    current = { source: source.version, bundles: production.bundles };
    options.onProduced?.(production);
  }

  const refresh = () =>
    (running ??= look()
      .then(() => {
        failure = null;
      })
      .catch((error: unknown) => {
        failure = error;
        options.onError?.(error);
      })
      .finally(() => {
        running = null;
      }));

  const allowed = (request: http.IncomingMessage) =>
    token === null ||
    timingSafeEqual(digest(request.headers.authorization ?? ""), digest(`Bearer ${token}`));

  function json(request: http.IncomingMessage, response: http.ServerResponse, value: unknown) {
    const body = JSON.stringify(value);
    const etag = `"${digest(body).toString("hex")}"`;
    if (request.headers["if-none-match"] === etag) {
      response.writeHead(304, { etag }).end();
      return;
    }
    response.writeHead(200, { "content-type": "application/json; charset=utf-8", etag });
    response.end(request.method === "HEAD" ? undefined : body);
  }

  const refuse = (response: http.ServerResponse, status: number, text: string, more = {}) =>
    void response
      .writeHead(status, { "content-type": "text/plain; charset=utf-8", ...more })
      .end(`${text}\n`);

  async function list(request: http.IncomingMessage, response: http.ServerResponse) {
    let timer: NodeJS.Timeout | undefined;
    const waited = new Promise<void>((ready) => (timer = setTimeout(ready, waitMs)));
    await Promise.race([refresh(), waited]);
    clearTimeout(timer);
    // The viewer keeps its last state then, and its admin sees that something is wrong.
    if (failure || !current) return refuse(response, 503, "The bundles are not ready.");
    json(request, response, {
      interface: SERVICE_INTERFACE,
      producer: `${converter.name}/${converter.version}`,
      bundles: current.bundles.map((b) => ({
        id: b.id,
        version: b.version,
        format,
        url: `bundles/${b.id}/${b.version}${format === "zip" ? ".zip" : "/files"}`,
        ...(b.changedAt ? { changedAt: b.changedAt } : {}),
      })),
    });
  }

  async function send(
    request: http.IncomingMessage,
    response: http.ServerResponse,
    bundle: PreparedBundle,
    rest: string,
  ) {
    const version = { "OKF-Bundle-Version": bundle.version };
    if (rest === ".zip") {
      const files: Record<string, Buffer> = {};
      for (const f of bundle.files) {
        const content = contentOf(f.content);
        files[f.path] = Buffer.isBuffer(content)
          ? content
          : Buffer.concat((await content.toArray()) as Buffer[]);
      }
      const zip = zipFiles(files);
      response.writeHead(200, {
        "content-type": "application/zip",
        "content-length": zip.length,
        ...version,
      });
      response.end(request.method === "HEAD" ? undefined : zip);
      return;
    }
    if (rest === "/files") {
      response.setHeader("OKF-Bundle-Version", bundle.version);
      json(request, response, {
        base: "content/",
        files: bundle.files.map(({ path, size, sha256 }) => ({ path, size, sha256 })),
      });
      return;
    }
    const file = rest.startsWith("/content/")
      ? bundle.files.find((f) => f.path === rest.slice("/content/".length))
      : undefined;
    if (!file) return refuse(response, 404, "Not found.");
    // Without a length: a file of the source may have changed since it was measured,
    // and the viewer notices by its SHA-256.
    response.writeHead(200, { "content-type": "application/octet-stream" });
    if (request.method === "HEAD") return void response.end();
    const content = contentOf(file.content);
    if (Buffer.isBuffer(content)) response.end(content);
    else await pipeline(content, response);
  }

  async function answer(request: http.IncomingMessage, response: http.ServerResponse) {
    response.setHeader("cache-control", "no-store");
    response.setHeader("x-content-type-options", "nosniff");
    if (!allowed(request)) {
      return refuse(response, 401, "A token is needed.", { "www-authenticate": "Bearer" });
    }
    if (request.method !== "GET" && request.method !== "HEAD") {
      return refuse(response, 405, "Only GET.", { allow: "GET, HEAD" });
    }
    let pathname: string;
    try {
      pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
    } catch {
      return refuse(response, 400, "No address.");
    }
    if (pathname === LIST_PATH) return list(request, response);
    const [, id, version, rest] =
      /^\/okf\/bundles\/([a-z0-9-]+)\/([0-9a-f]{64})(\.zip|\/.+)$/s.exec(pathname) ?? [];
    const bundle = id && kept.get(id)?.find((b) => b.version === version);
    if (!bundle) return refuse(response, 404, "Not found.");
    return send(request, response, bundle, rest);
  }

  return {
    refresh,
    handle(request, response) {
      answer(request, response).catch((error: unknown) => {
        options.onError?.(error);
        if (response.headersSent) response.destroy();
        else refuse(response, 500, "The file cannot be read.");
      });
    },
  };
}

/** Whether an address of this computer is reached from it alone. */
const isLocal = (host: string) => ["localhost", "127.0.0.1", "::1"].includes(host);

/**
 * Starts the service. Beyond this computer it needs a token, because it
 * would show the source to everyone who finds its address.
 */
export async function serve(
  options: ServeOptions & { host?: string; port?: number },
): Promise<{ url: string; close: () => Promise<void> }> {
  const { host = "127.0.0.1", port = 3390 } = options;
  if (!options.token && !isLocal(host)) {
    throw new ProducerError(`A service on ${host} is reached by others and needs a token.`);
  }
  const service = createService(options);
  const server = http.createServer(service.handle);
  await new Promise<void>((ready, fail) => {
    server.once("error", (error: NodeJS.ErrnoException) =>
      fail(
        error.code === "EADDRINUSE"
          ? new ProducerError(`The port ${port} is in use; choose another one with --port.`)
          : error,
      ),
    );
    server.listen(port, host, ready);
  });
  void service.refresh();
  const address = server.address();
  const used = address && typeof address === "object" ? address.port : port;
  return {
    url: `http://${host.includes(":") ? `[${host}]` : host}:${used}${LIST_PATH}`,
    async close() {
      server.closeAllConnections();
      await new Promise((closed) => server.close(closed));
    },
  };
}
