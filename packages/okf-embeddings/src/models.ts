import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { EmbeddingProfile } from "./profile";

/** The hub the files of a profile are fetched from. */
export const MODEL_HUB = "https://huggingface.co";

/** Thrown when the files of a model are not there and may not or cannot be fetched. */
export class ModelUnavailable extends Error {}

export type ModelFileOptions = {
  /** May the files be fetched; without it they must lie in the directory. */
  download: boolean;
  /** `fetch` by default; a test passes its own. */
  fetch?: typeof fetch;
  /** The address of the hub; `MODEL_HUB` by default. */
  hub?: string;
};

function digestOf(file: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const hash = createHash("sha256");
    fs.createReadStream(file)
      .on("data", (chunk) => hash.update(chunk))
      .on("error", reject)
      .on("end", () => resolve(hash.digest("hex")));
  });
}

/** Whether a file is there with the size and the digest the profile names. */
async function intact(file: string, want: { bytes: number; sha256: string }): Promise<boolean> {
  let size: number;
  try {
    size = fs.statSync(file).size;
  } catch {
    return false;
  }
  return size === want.bytes && (await digestOf(file)) === want.sha256;
}

/**
 * Makes sure the files of a profile lie in `<directory>/<profile id>/`, each
 * with the size and the SHA-256 the profile names, and returns that
 * directory. A file that is missing or wrong is fetched from the revision
 * of the profile on the hub, checked, and only then moved into place. With
 * `download: false` nothing is fetched. Nothing but the files the profile
 * lists is ever requested, and no code of a model is run.
 */
export async function ensureModelFiles(
  profile: EmbeddingProfile,
  directory: string,
  options: ModelFileOptions,
): Promise<string> {
  const target = path.join(directory, profile.id);
  const get = options.fetch ?? fetch;
  const hub = options.hub ?? MODEL_HUB;
  for (const [name, want] of Object.entries(profile.files)) {
    const file = path.join(target, ...name.split("/"));
    if (await intact(file, want)) continue;
    if (!options.download) {
      throw new ModelUnavailable(
        `The file ${name} of the model ${profile.id} is missing or not the expected one, and fetching is off.`,
      );
    }
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const part = `${file}.${process.pid}.part`;
    try {
      const url = `${hub}/${profile.source}/resolve/${profile.revision}/${name}`;
      const response = await get(url, { redirect: "follow" });
      if (!response.ok || !response.body) {
        throw new ModelUnavailable(
          `Fetching ${name} of the model ${profile.id} failed with status ${response.status}.`,
        );
      }
      const out = fs.createWriteStream(part);
      let bytes = 0;
      for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
        bytes += chunk.length;
        // More than the profile names is not the file: stop before the disk fills.
        if (bytes > want.bytes) {
          out.destroy();
          throw new ModelUnavailable(
            `The file ${name} of the model ${profile.id} is too long.`,
          );
        }
        if (!out.write(chunk)) await new Promise<void>((r) => out.once("drain", () => r()));
      }
      await new Promise<void>((resolve, reject) => {
        out.on("error", reject);
        out.end(resolve);
      });
      if (!(await intact(part, want))) {
        throw new ModelUnavailable(
          `The fetched file ${name} of the model ${profile.id} does not have the expected digest.`,
        );
      }
      fs.renameSync(part, file);
    } catch (error) {
      fs.rmSync(part, { force: true });
      if (error instanceof ModelUnavailable) throw error;
      throw new ModelUnavailable(
        `Fetching ${name} of the model ${profile.id} failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }
  return target;
}
