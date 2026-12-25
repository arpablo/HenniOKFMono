import { createHash } from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { FetchError } from "./contract.ts";

/**
 * Fetching from a web service with `GET`. It uses the client of Node rather
 * than `fetch`, which a framework may replace by one that caches. A redirect
 * is an error and never followed, so that the token reaches no other
 * address. No message holds the token or the query of an address.
 */

export type HttpClient = {
  /**
   * Opens an answer; its body is read with `textOf` or `saveTo`. Throws a
   * `FetchError` for every status but 200, and 304 when an `etag` was sent.
   */
  get: (
    url: URL,
    options?: { etag?: string | null; signal?: AbortSignal },
  ) => Promise<http.IncomingMessage>;
  /** Closes the connections kept open. */
  close: () => void;
};

/** How many files are fetched at the same time. */
export const PARALLEL = 8;

const TIME = "The time to fetch is exceeded.";

/** What a status means, or null when the answer can be read. */
function refusal(status: number, url: URL, etag: boolean): string | null {
  if (status === 200 || (status === 304 && etag)) return null;
  if (status === 401) {
    return "The service requires signing in (401): a token is missing, invalid or expired.";
  }
  if (status === 403) {
    return "The service refuses access (403): the token does not allow reading this content.";
  }
  if (status === 404) return `The service has nothing at ${url.pathname} (404).`;
  if (status >= 300 && status < 400 && status !== 304) {
    return `The service redirects ${url.pathname} (${status}); a redirect is not followed.`;
  }
  return `The service answers ${url.pathname} with the status ${status}.`;
}

/** An error of the network as one fit for the user. */
function explained(error: unknown, signal?: AbortSignal): FetchError {
  if (error instanceof FetchError) return error;
  if (signal?.aborted) {
    return signal.reason instanceof FetchError ? signal.reason : new FetchError(TIME);
  }
  const { code } = error as NodeJS.ErrnoException;
  if (code === "ERR_INVALID_CHAR") {
    return new FetchError("The token holds a character that a header cannot carry.");
  }
  return new FetchError(`The service is not reachable: ${code ?? (error as Error).message}`);
}

export function openClient(token: string | null, deadline: AbortSignal): HttpClient {
  const options = { keepAlive: true, maxSockets: PARALLEL };
  const agents = { "http:": new http.Agent(options), "https:": new https.Agent(options) };
  return {
    get(url, { etag, signal } = {}) {
      const until = signal ? AbortSignal.any([deadline, signal]) : deadline;
      const secure = url.protocol === "https:";
      return new Promise((ok, fail) => {
        const failed = (error: unknown) => fail(explained(error, until));
        try {
          until.throwIfAborted();
          const request = (secure ? https : http).get(
            url,
            {
              agent: agents[secure ? "https:" : "http:"],
              signal: until,
              headers: {
                "accept-encoding": "identity",
                "user-agent": "okf-sources",
                ...(token ? { authorization: `Bearer ${token}` } : {}),
                ...(etag ? { "if-none-match": etag } : {}),
              },
            },
            (response) => {
              const encoding = response.headers["content-encoding"] ?? "identity";
              const reason =
                refusal(response.statusCode ?? 0, url, Boolean(etag)) ??
                (encoding === "identity"
                  ? null
                  : `The service compresses ${url.pathname} (${encoding}) without being asked to.`);
              // Whoever reads the body handles its errors; one that is not read has none to report.
              response.on("error", () => {});
              if (!reason) return ok(response);
              response.destroy();
              fail(new FetchError(reason));
            },
          );
          request.on("error", failed);
        } catch (error) {
          failed(error);
        }
      });
    },
    close() {
      agents["http:"].destroy();
      agents["https:"].destroy();
    },
  };
}

/** Lets at most `limit` bytes through. */
function capped(limit: number, tooLarge: string, seen: (chunk: Buffer) => void): Transform {
  let bytes = 0;
  return new Transform({
    transform(chunk: Buffer, _, done) {
      bytes += chunk.length;
      if (bytes > limit) return done(new FetchError(tooLarge));
      seen(chunk);
      done(null, chunk);
    },
  });
}

/** The body of an answer as text, of at most `limit` bytes. */
export async function textOf(
  response: http.IncomingMessage,
  limit: number,
  tooLarge: string,
  signal: AbortSignal,
): Promise<string> {
  const chunks: Buffer[] = [];
  const all = capped(limit, tooLarge, (chunk) => chunks.push(chunk));
  all.resume();
  try {
    await pipeline(response, all);
  } catch (error) {
    throw explained(error, signal);
  }
  return Buffer.concat(chunks).toString("utf8");
}

/** Writes the body of an answer, of at most `limit` bytes, into a new file; returns size and SHA-256. */
export async function saveTo(
  response: http.IncomingMessage,
  file: string,
  limit: number,
  tooLarge: string,
  signal: AbortSignal,
): Promise<{ size: number; sha256: string }> {
  const hash = createHash("sha256");
  let size = 0;
  const all = capped(limit, tooLarge, (chunk) => {
    hash.update(chunk);
    size += chunk.length;
  });
  try {
    await pipeline(response, all, fs.createWriteStream(file, { flags: "wx" }));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).syscall === "open") {
      throw new FetchError(
        `A file cannot be written: ${(error as NodeJS.ErrnoException).code}. Two names may differ only in upper and lower case.`,
      );
    }
    throw explained(error, signal);
  }
  return { size, sha256: hash.digest("hex") };
}
