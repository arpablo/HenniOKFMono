import http from "node:http";
import { Readable } from "node:stream";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import type { CookieJar } from "./cookies";

/** The scheme of the window and its one host. */
export const SCHEME = "okf-viewer";
export const HOST = "app";
export const ORIGIN = `${SCHEME}://${HOST}`;

/** Statuses whose answer has no body; `Response` refuses one for them. */
const NO_BODY = new Set([101, 103, 204, 205, 304]);

export type BridgeOptions = {
  /** The Unix domain socket of the host. */
  socket: string;
  /** Cookies of the viewer, kept for the window. */
  jar: CookieJar;
  /** Headers added to every request, such as the token of the owner. */
  headers?: Record<string, string>;
};

/**
 * Passes one request of the window to the viewer on its socket and turns the
 * answer into a `Response`, streaming in both directions, so that the
 * streaming of React server components and server actions keeps working.
 * The viewer sees the host `app`, the same host as the origin the window
 * sends, so the check of server actions on the origin passes. A redirect to
 * an absolute address of that host is turned back to the scheme.
 */
export function forward(request: Request, options: BridgeOptions): Promise<Response> {
  const url = new URL(request.url);
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });
  delete headers.cookie;
  headers.host = HOST;
  headers["x-forwarded-proto"] = "http";
  const cookie = options.jar.header();
  if (cookie) headers.cookie = cookie;
  Object.assign(headers, options.headers ?? {});

  return new Promise<Response>((resolve, reject) => {
    const outgoing = http.request(
      {
        socketPath: options.socket,
        method: request.method,
        path: `${url.pathname}${url.search}`,
        headers,
      },
      (incoming) => {
        const set = incoming.headers["set-cookie"] ?? [];
        options.jar.take(set);
        const answer = new Headers();
        for (const [key, value] of Object.entries(incoming.headers)) {
          if (value === undefined || key === "set-cookie") continue;
          if (key === "location") {
            answer.set(key, toScheme(String(value)));
            continue;
          }
          for (const one of Array.isArray(value) ? value : [value]) answer.append(key, one);
        }
        const status = incoming.statusCode ?? 502;
        const body = NO_BODY.has(status)
          ? null
          : (Readable.toWeb(incoming) as unknown as ReadableStream<Uint8Array>);
        if (body === null) incoming.resume();
        resolve(
          new Response(body, { status, statusText: incoming.statusMessage, headers: answer }),
        );
      },
    );
    outgoing.on("error", reject);
    if (request.body && !["GET", "HEAD"].includes(request.method)) {
      Readable.fromWeb(request.body as unknown as WebReadableStream<Uint8Array>).pipe(outgoing);
    } else {
      outgoing.end();
    }
  });
}

/** An absolute address of the viewer, as `http://app/...`, on the scheme of the window. */
export function toScheme(location: string): string {
  for (const prefix of [`http://${HOST}`, `https://${HOST}`]) {
    if (location === prefix || location.startsWith(`${prefix}/`)) {
      return `${ORIGIN}${location.slice(prefix.length) || "/"}`;
    }
  }
  return location;
}
