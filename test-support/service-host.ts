import { createHash } from "node:crypto";
import http from "node:http";
import type { AddressInfo } from "node:net";

/**
 * A web service for the tests that delivers bundles over HTTP as
 * `packages/okf-sources/src/service-list.ts` describes it: the list at
 * `/okf/bundles`, a directory with its files below `/okf/content/<id>/`, a
 * zip file at `/okf/<id>.zip`. The version of a bundle is a hash of its
 * files unless the test sets one.
 */

export type HostedBundle = {
  format?: "directory" | "zip";
  files: Record<string, string | Buffer>;
  version?: string;
  changedAt?: string;
};

type Answer = (request: http.IncomingMessage, response: http.ServerResponse) => void;

export type ServiceHost = {
  /** The address of the list. */
  url: string;
  /** The bundles it delivers from now on. */
  bundles: Record<string, HostedBundle>;
  /** Answers of the test in place of the usual ones, by path. */
  answers: Record<string, Answer>;
  /** The paths asked for since the last call. */
  asked: () => string[];
  /** From now on every request is refused as without a valid token. */
  refuse: (refused: boolean) => void;
  close: () => Promise<void>;
};

export const sha256 = (content: string | Buffer) =>
  createHash("sha256").update(content).digest("hex");

/** Starts a service; `zip` packs the files of a bundle of the format `zip`. */
export async function startServiceHost(
  token: string | null = null,
  zip?: (files: HostedBundle["files"]) => Buffer,
): Promise<ServiceHost> {
  let refusing = false;
  let paths: string[] = [];
  const versionOf = (b: HostedBundle) => b.version ?? sha256(JSON.stringify(b.files));

  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost");
    paths.push(pathname);
    if (refusing || (token && request.headers.authorization !== `Bearer ${token}`)) {
      response.writeHead(401).end();
      return;
    }
    const own = host.answers[pathname];
    if (own) return own(request, response);
    const json = (value: unknown) => {
      const body = JSON.stringify(value);
      const etag = `"${sha256(body)}"`;
      if (request.headers["if-none-match"] === etag) return response.writeHead(304).end();
      response.writeHead(200, { "content-type": "application/json", etag }).end(body);
    };
    if (pathname === "/okf/bundles") {
      return json({
        interface: 1,
        producer: "test-service/1.0",
        bundles: Object.entries(host.bundles).map(([id, b]) => ({
          id,
          version: versionOf(b),
          format: b.format ?? "directory",
          url: b.format === "zip" ? `${id}.zip` : `content/${id}/files`,
          ...(b.changedAt ? { changedAt: b.changedAt } : {}),
        })),
      });
    }
    const packed = /^\/okf\/([^/]+)\.zip$/.exec(pathname)?.[1];
    if (zip && packed && host.bundles[packed]) {
      return response.writeHead(200).end(zip(host.bundles[packed].files));
    }
    const [, id, file] = /^\/okf\/content\/([^/]+)\/(.+)$/.exec(pathname) ?? [];
    const files = id ? host.bundles[id]?.files : undefined;
    if (files && file === "files") {
      return json({
        files: Object.entries(files).map(([path, content]) => ({
          path,
          size: Buffer.byteLength(content),
          sha256: sha256(content),
        })),
      });
    }
    const content = files?.[decodeURIComponent(file ?? "")];
    if (content === undefined) return response.writeHead(404).end();
    response.writeHead(200).end(content);
  });
  await new Promise<void>((ready) => server.listen(0, "localhost", ready));

  const host: ServiceHost = {
    url: `http://localhost:${(server.address() as AddressInfo).port}/okf/bundles`,
    bundles: {},
    answers: {},
    asked() {
      const all = paths;
      paths = [];
      return all;
    },
    refuse(refused) {
      refusing = refused;
    },
    async close() {
      server.closeAllConnections();
      await new Promise((closed) => server.close(closed));
    },
  };
  return host;
}
