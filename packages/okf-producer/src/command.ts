import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { parseActor } from "@okfmono/okf/actor";
import { isSlug } from "@okfmono/okf/slug";
import { BUNDLE_FORMATS, type BundleFormat } from "@okfmono/okf-sources/service-list";
import type { Output } from "./check-source.ts";
import { type Checked, checkReport, checkSources } from "./check.ts";
import { type Converter, ProducerError } from "./converter.ts";
import { type Production, produce } from "./produce.ts";
import { publish } from "./publish.ts";
import { type ServeOptions, serve } from "./serve.ts";
import { isAddress, openSource, sourcePath } from "./source.ts";

/**
 * The command line of a converter. Every converter gets the same two
 * commands from it: `serve` runs it as a web service, `publish` runs it once
 * and writes into a folder or a repository. Tokens come from the
 * environment, never from the command line, where every process of the
 * computer could read them.
 */

/** The variables with the tokens. */
export const TOKENS = {
  /** For a repository as the source. */
  source: "OKF_PRODUCER_SOURCE_TOKEN",
  /** For a repository as the target. */
  target: "OKF_PRODUCER_TARGET_TOKEN",
  /** What a viewer has to send to the service. */
  service: "OKF_PRODUCER_TOKEN",
} as const;

export function usage(command: string): string {
  return `${command} serve --source <folder or repository> [--source-path <folder in it>]
    [--source-branch <branch or tag>]
    [--port 3390] [--host 127.0.0.1] [--format directory|zip]
${command} publish --source <folder or repository> [--source-path <folder in it>]
    [--source-branch <branch or tag>] --target <folder or repository>
    [--path <folder in the target>] [--branch <branch>]

--source-path converts one folder of the source, as if nothing else were there.
Both take --exclude <folder>, more than once if needed, and --author <who wrote the source>,
such as human:anna. --title names the bundle, and --id gives it a lasting name for its address
(lowercase letters, digits and hyphens); without them the name of the source counts. A repository is an address starting with https://.

Tokens stand in the environment: ${TOKENS.source} for the source,
${TOKENS.target} for the target, ${TOKENS.service} for those who read the service.`;
}

const OPTIONS = {
  source: { type: "string" },
  "source-path": { type: "string" },
  "source-branch": { type: "string" },
  exclude: { type: "string", multiple: true },
  author: { type: "string" },
  id: { type: "string" },
  title: { type: "string" },
  target: { type: "string" },
  path: { type: "string" },
  branch: { type: "string" },
  port: { type: "string" },
  host: { type: "string" },
  format: { type: "string" },
  help: { type: "boolean", short: "h" },
} as const;

/** Which options only one of the commands takes. */
const ONLY = {
  serve: ["port", "host", "format"],
  publish: ["target", "path", "branch"],
} as const;

export type CommandOptions = {
  /** How the command is called, for its help. */
  command: string;
  env?: Record<string, string | undefined>;
  /** Where relative paths start; npm names it in `INIT_CWD`. */
  cwd?: string;
  out?: Output;
  /** Ends `serve`; without it the service runs until the process ends. */
  signal?: AbortSignal;
  /** The schemes Git may speak; for tests. */
  schemes?: readonly string[];
};

const summary = (p: Production) =>
  p.bundles
    .map((b) => `${b.id}: ${b.files.length} files, version ${b.version.slice(0, 12)}`)
    .join("\n");

/** What could not be converted, each text once with its files. */
function messagesText({ messages }: Production): string {
  return messages.map((m) => `  ${m.file ? `${m.file}: ` : ""}${m.text}`).join("\n");
}

/** Whether one folder is or holds the other. */
function overlap(a: string, b: string): boolean {
  const inside = (x: string, y: string) => {
    const way = path.relative(x, y);
    return (
      way === "" || (way !== ".." && !way.startsWith(`..${path.sep}`) && !path.isAbsolute(way))
    );
  };
  return inside(a, b) || inside(b, a);
}

/** Runs a converter from the command line and returns the exit code. */
export async function runConverter(
  converter: Converter,
  argv: string[],
  options: CommandOptions,
): Promise<number> {
  const { command, env = process.env, out = console, schemes } = options;
  const cwd = options.cwd ?? (env.INIT_CWD || process.cwd());
  let parsed;
  try {
    parsed = parseArgs({ args: argv, allowPositionals: true, options: OPTIONS });
  } catch (error) {
    out.error(`${(error as Error).message}\n\n${usage(command)}`);
    return 2;
  }
  const { values, positionals } = parsed;
  if (values.help) {
    out.log(usage(command));
    return 0;
  }
  const [mode] = positionals;
  const wrong = (text: string) => {
    out.error(`${text}\n\n${usage(command)}`);
    return 2;
  };
  if (positionals.length !== 1 || (mode !== "serve" && mode !== "publish")) {
    return wrong("Choose serve or publish.");
  }
  if (!values.source) return wrong("--source is missing.");
  if (mode === "publish" && !values.target) return wrong("--target is missing.");
  const other = ONLY[mode === "serve" ? "publish" : "serve"].find(
    (o) => values[o] !== undefined,
  );
  if (other) return wrong(`${mode} takes no --${other}.`);
  const format = (values.format ?? "directory") as BundleFormat;
  if (!BUNDLE_FORMATS.includes(format)) {
    return wrong(`--format is ${BUNDLE_FORMATS.join(" or ")}.`);
  }
  const port = Number(values.port ?? 3390);
  if (!Number.isInteger(port) || port < 0 || port > 65535) return wrong("--port is a number.");

  const author = values.author?.trim() || null;
  if (author && parseActor(author).form === "malformed") {
    return wrong("--author is an actor of OKF, such as human:anna or team:docs.");
  }
  const id = values.id ?? null;
  if (id !== null && !isSlug(id)) {
    return wrong("--id holds lowercase letters, digits and single hyphens.");
  }
  if (converter.layout !== "bundle" && (id !== null || values.title !== undefined)) {
    return wrong(`${converter.name} makes several bundles and takes neither --id nor --title.`);
  }
  const told = { author, id, title: values.title?.trim() || null };

  const place = (p: string) =>
    isAddress(p) || /^[^/\\]+@[^/\\]+:/.test(p) ? p : path.resolve(cwd, p);
  const token = (name: string) => env[name]?.trim() || null;
  const source = place(values.source);
  if (values["source-branch"] && path.isAbsolute(source)) {
    return wrong("--source-branch needs a repository as the source.");
  }
  const cache = fs.mkdtempSync(path.join(os.tmpdir(), "okf-producer-"));
  const open = () =>
    openSource({
      source,
      path: values["source-path"],
      ref: values["source-branch"],
      exclude: values.exclude,
      cache,
      token: token(TOKENS.source),
      schemes,
    });
  try {
    // Before a service starts that could never deliver anything.
    sourcePath(values["source-path"]);
    if (mode === "serve") {
      const access = token(TOKENS.service);
      const service: ServeOptions = {
        converter,
        open,
        ...told,
        format,
        token: access,
        onProduced: (p) => out.log([summary(p), messagesText(p)].filter(Boolean).join("\n")),
        onError: (e) => out.error(e instanceof Error ? e.message : String(e)),
      };
      const running = await serve({ ...service, host: values.host, port });
      out.log(
        `${converter.name} serves at ${running.url}${access ? ", with a token" : ""}. Ctrl+C ends it.`,
      );
      await new Promise<void>((done) => {
        if (options.signal) options.signal.addEventListener("abort", () => done());
        else for (const s of ["SIGINT", "SIGTERM"] as const) process.once(s, () => done());
      });
      await running.close();
      return 0;
    }

    const target = place(values.target!);
    if (!isAddress(source) && !isAddress(target)) {
      const from = path.join(source, sourcePath(values["source-path"]));
      if (overlap(from, path.join(target, values.path ?? ""))) {
        throw new ProducerError("The source and the target must not lie in each other.");
      }
    }
    const production = await produce(converter, await open(), told);
    out.log([summary(production), messagesText(production)].filter(Boolean).join("\n"));
    const check = async (directory: string) => {
      const checked: Checked = await checkSources([
        { id: converter.name, kind: "directory", directory, layout: converter.layout },
      ]);
      out.log(checkReport(checked));
    };
    const done = await publish(converter, production.bundles, {
      target,
      path: values.path,
      branch: values.branch,
      token: token(TOKENS.target),
      schemes,
      check,
    });
    const changes = done.written.length + done.removed.length;
    if (done.commit) {
      out.log(
        `Pushed ${done.commit.slice(0, 12)} to ${done.branch}, ${changes} files changed.`,
      );
    } else out.log(changes > 0 ? `${changes} files changed.` : "Nothing changed.");
    return 0;
  } catch (error) {
    if (!(error instanceof ProducerError)) throw error;
    out.error(error.message);
    return 1;
  } finally {
    fs.rmSync(cache, { recursive: true, force: true });
  }
}
