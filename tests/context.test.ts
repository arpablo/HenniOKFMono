import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

/**
 * The lists of `context/` lead to one file per topic. A decision keeps its
 * number and a determination its letters, so every reference to one in the
 * repository must be found in the list and in the file it names.
 */

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CONTEXT = path.join(ROOT, "context");
const read = (file: string) =>
  fs.readFileSync(path.join(CONTEXT, file), "utf8").replaceAll("\r\n", "\n");
const topics = (directory: string) =>
  fs.readdirSync(path.join(CONTEXT, directory)).map((file) => `${directory}/${file}`);

const HEADINGS = [
  "Decided by the user",
  "Determined by Claude, confirmed",
  "Determined by Claude, unconfirmed",
];

/** Every entry as `id | section | file`, from the list or from a file of a topic. */
function entries(text: string, pattern: RegExp, file?: string): string[] {
  return text.split(/^## /m).flatMap((section) => {
    const heading = section.slice(0, section.indexOf("\n"));
    if (!HEADINGS.includes(heading)) return [];
    return [...section.matchAll(pattern)].map(
      (match) => `${match[1]} | ${heading} | ${file ?? match[2]}`,
    );
  });
}

const listed = entries(
  read("decisions.md"),
  /^\| (\d+|[A-Z]{1,2}) \|.*\]\((decisions\/[a-z-]+\.md)\) \|$/gm,
);
const written = topics("decisions").flatMap((file) =>
  entries(read(file), /^(?:- \*\*)?(\d+|[A-Z]{1,2})\. /gm, file),
);
const ids = listed.map((entry) => entry.slice(0, entry.indexOf(" ")));

describe("the decisions", () => {
  it("stand in the file and the section the list names", () => {
    expect(listed.length).toBeGreaterThan(200);
    expect([...written].sort()).toEqual([...listed].sort());
  });

  it("have a number or letters of their own", () => {
    expect(ids.filter((id, at) => ids.indexOf(id) !== at)).toEqual([]);
  });

  it("are found from every reference in the repository", () => {
    const known = new Set(ids);
    // Withdrawn or moved up, named in the introduction of the list.
    for (const id of "T U V W X Y Z AA AB AT AU AV AW AX AY AZ BA BB BC BD BE BF BG".split(
      " ",
    )) {
      known.add(id);
    }
    const files = execFileSync(
      "git",
      [
        "ls-files",
        "-z",
        "--cached",
        "--others",
        "--exclude-standard",
        "--",
        "*.md",
        "*.ts",
        "*.tsx",
        "*.mjs",
      ],
      {
        cwd: ROOT,
        encoding: "utf8",
      },
    );
    const lost = files
      .split("\0")
      .filter((file) => file && fs.existsSync(path.join(ROOT, file)))
      .flatMap((file) => {
        const text = fs.readFileSync(path.join(ROOT, file), "utf8");
        return [
          ...text.matchAll(/\bdecisions?\s+(\d+)\b/gi),
          ...text.matchAll(/\b[Dd]eterminations?\s+([A-Z]{1,2})\b/g),
        ]
          .filter((match) => !known.has(match[1]!))
          .map((match) => `${file}: ${match[0]}`);
      });
    expect(lost).toEqual([]);
  });
});

describe("the lists", () => {
  it.each(["decisions", "status", "inventory", "memory"])("%s.md names every file", (name) => {
    const linked = [...read(`${name}.md`).matchAll(/\]\(([a-z]+\/[a-z-]+\.md)\)/g)].map(
      (match) => match[1],
    );
    expect([...new Set(linked)].sort()).toEqual(topics(name).sort());
  });

  it("name every entry of the status", () => {
    const rows = [
      ...read("status.md").matchAll(/^\| [\d-]{10} \| (.+) \| \[.*\]\((.+)\) \|$/gm),
    ];
    const headings = topics("status").flatMap((file) =>
      [...read(file).matchAll(/^## (?:\d{4}-\d\d-\d\d[:.] )?(.+)$/gm)].map(
        (match) => `${match[1]} | ${file}`,
      ),
    );
    expect(headings.sort()).toEqual(rows.map((row) => `${row[1]} | ${row[2]}`).sort());
  });

  it("lead to files that exist", () => {
    const files = ["decisions", "status", "inventory", "memory"].flatMap((name) => [
      `${name}.md`,
      ...topics(name),
    ]);
    const broken = files.flatMap((file) =>
      [...read(file).matchAll(/\]\((?!https?:)([^)#\s]+)/g)]
        .filter((match) => !fs.existsSync(path.resolve(CONTEXT, path.dirname(file), match[1]!)))
        .map((match) => `${file}: ${match[1]}`),
    );
    expect(broken).toEqual([]);
  });
});
