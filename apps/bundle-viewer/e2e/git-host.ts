import { execFileSync, spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import type { AddressInfo } from "node:net";
import os from "node:os";
import path from "node:path";

/**
 * A Git host for the browser tests: one repository in a temporary directory,
 * served over HTTP by `git http-backend`, the program behind a Git server.
 * It asks for the token as GitHub and Gitea do, so that the viewer fetches
 * from it the way it fetches from them, over the network and signed in.
 */

export type GitHost = {
  /** The address of the repository. */
  url: string;
  /** Writes files, commits them on `main` and returns the commit. */
  commit(files: Record<string, string>, message: string): string;
  /** From now on every request is refused as without a valid token. */
  refuse(refused: boolean): void;
  /** The requests answered so far, with and without the right token. */
  requests: { allowed: number; refused: number };
  close(): Promise<void>;
};

/** Git without the settings of the computer, so that a commit works everywhere. */
const ENV = {
  ...process.env,
  GIT_CONFIG_NOSYSTEM: "1",
  GIT_CONFIG_GLOBAL: "/dev/null",
  GIT_AUTHOR_NAME: "Test",
  GIT_AUTHOR_EMAIL: "test@example.org",
  GIT_COMMITTER_NAME: "Test",
  GIT_COMMITTER_EMAIL: "test@example.org",
};

export async function startGitHost(token: string): Promise<GitHost> {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "okf-git-host-"));
  const work = path.join(root, "handbooks");
  const git = (...args: string[]) =>
    execFileSync("git", ["-C", work, ...args], { env: ENV, encoding: "utf8" }).trim();
  fs.mkdirSync(work);
  git("init", "--quiet", "--initial-branch=main");
  git("config", "core.autocrlf", "false");

  const wanted = `Basic ${Buffer.from(`x-access-token:${token}`).toString("base64")}`;
  const requests = { allowed: 0, refused: 0 };
  let refusing = false;

  const server = http.createServer((request, response) => {
    if (refusing || request.headers.authorization !== wanted) {
      requests.refused++;
      response.writeHead(401, { "www-authenticate": 'Basic realm="Git"' }).end();
      return;
    }
    requests.allowed++;
    const address = new URL(request.url ?? "/", "http://localhost");
    // The interface of CGI: the request in the environment, its body on stdin.
    const backend = spawn("git", ["http-backend"], {
      env: {
        ...ENV,
        GIT_PROJECT_ROOT: root,
        GIT_HTTP_EXPORT_ALL: "1",
        REQUEST_METHOD: request.method,
        PATH_INFO: address.pathname,
        QUERY_STRING: address.search.slice(1),
        CONTENT_TYPE: request.headers["content-type"] ?? "",
        CONTENT_LENGTH: request.headers["content-length"] ?? "",
        HTTP_CONTENT_ENCODING: String(request.headers["content-encoding"] ?? ""),
        GIT_PROTOCOL: String(request.headers["git-protocol"] ?? ""),
        REMOTE_ADDR: "127.0.0.1",
      },
      stdio: ["pipe", "pipe", "ignore"],
    });
    // The program may end before it read the whole body.
    backend.stdin.on("error", () => {});
    request.pipe(backend.stdin);
    const chunks: Buffer[] = [];
    backend.stdout.on("data", (chunk: Buffer) => chunks.push(chunk));
    backend.on("error", () => response.writeHead(500).end());
    backend.on("close", () => {
      if (response.writableEnded) return;
      const output = Buffer.concat(chunks);
      const end = output.indexOf("\r\n\r\n");
      let status = 200;
      for (const line of output.subarray(0, end).toString("latin1").split("\r\n")) {
        const [name, value] = line.split(/:\s*/, 2);
        if (name.toLowerCase() === "status") status = Number.parseInt(value, 10);
        else response.setHeader(name, value);
      }
      response.writeHead(status).end(output.subarray(end + 4));
    });
  });
  await new Promise<void>((ready) => server.listen(0, "localhost", ready));

  return {
    url: `http://localhost:${(server.address() as AddressInfo).port}/handbooks/.git`,
    commit(files, message) {
      for (const [file, content] of Object.entries(files)) {
        const target = path.join(work, ...file.split("/"));
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, content);
      }
      git("add", "--all");
      git("commit", "--quiet", "--message", message);
      return git("rev-parse", "HEAD");
    },
    refuse(refused) {
      refusing = refused;
    },
    requests,
    async close() {
      server.closeAllConnections();
      await new Promise((closed) => server.close(closed));
      fs.rmSync(root, { recursive: true, force: true });
    },
  };
}
