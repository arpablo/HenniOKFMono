---
type: Tutorial
title: Make better pages
description: From a source to pages with folders, links, pictures and provenance, shown with a complete converter for recipes, and the decisions behind it.
tags: [tutorial, converters, provenance, links]
generated: { by: claude-code/2.1.358, at: "2026-12-26T13:45:00Z" }
---

# Decide before you write code

[Write a converter](write-a-converter.md) makes a flat list of short pages. Real
sources have more in them. Answer these questions first, on paper.

| Question | What depends on it |
| --- | --- |
| What is one page? | a row, a file, a chapter. Take what a reader would look for and comment on |
| What is its address made from? | it should stay the same when the content changes. A key of the source is best, a title is good, a row number is bad |
| Which types are there? | readers filter by them. A few clear words are better than one for all |
| What is a link in the source? | links make the graph, and they let agents find their way |
| Who wrote it, and when? | the trust badge |
| What must not go out? | leave it out in the converter. What is in the bundle can be read |

# The example

You build a converter for recipes. Each recipe is a JSON file, some with a
picture beside it. Make the folder `apps/recipes/example` in your clone with two of
them. This is `example/bread.json`.

```json
{
  "title": "Rye bread",
  "category": "Baking",
  "summary": "A plain loaf that keeps for a week.",
  "by": "Anna Miller",
  "picture": "pictures/bread.svg",
  "goesWith": ["Herb butter", "Radishes"],
  "steps": ["Mix flour, water and sourdough.", "Let it rest overnight.", "Bake for an hour."]
}
```

This is `example/butter.json`.

```json
{
  "title": "Herb butter",
  "category": "Spreads",
  "summary": "Soft butter with chives.",
  "steps": ["Chop the chives.", "Stir them into the butter."]
}
```

And this picture is `example/pictures/bread.svg`.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 60">
  <ellipse cx="60" cy="32" rx="50" ry="22" fill="#b07a3f" />
</svg>
```

# The converter

It has two files. The first is `apps/recipes/converter.mts` with the
converter alone, so that a test can use it.

```ts
import path from "node:path";
import {
  type Converter,
  type FileContent,
  ProducerError,
} from "@okfmono/okf-producer/converter";
import { slugify } from "@okfmono/okf/slug";

type Recipe = {
  title: string;
  category: string;
  summary?: string;
  by?: string;
  picture?: string;
  goesWith?: string[];
  steps: string[];
};

const NAME = "recipes";
const VERSION = "1.0.0";
/** Which name in the source stands for which actor of OKF. */
const ACTORS: Record<string, string> = { "Anna Miller": "human:anna.miller" };

/** A page. JSON is valid YAML, so every value is written safely. */
function page(data: Record<string, unknown>, body: string): string {
  const lines = Object.entries(data)
    .filter(([, value]) => value !== undefined)
    .map(([key, value]) => `${key}: ${JSON.stringify(value)}`);
  return `---\n${lines.join("\n")}\n---\n\n${body}\n`;
}

/** The way from one page to another. */
const link = (from: string, to: string) => path.posix.relative(path.posix.dirname(from), to);

export const recipes: Converter = {
  name: NAME,
  version: VERSION,
  layout: "bundle",
  async convert(source, { id, title, author, report }) {
    // First pass: read everything and give each recipe its address.
    const found = new Map<string, { recipe: Recipe; file: string; from: string; at: string }>();
    for (const f of source.files.filter((f) => f.path.endsWith(".json"))) {
      let recipe: Recipe;
      try {
        recipe = JSON.parse(source.text(f.path)) as Recipe;
      } catch {
        throw new ProducerError(`${f.path} is no valid JSON.`);
      }
      if (!recipe.title || !recipe.category || !Array.isArray(recipe.steps)) {
        report("left out, it needs title, category and steps", f.path);
        continue;
      }
      const file = `${slugify(recipe.category)}/${slugify(recipe.title)}.md`;
      if (found.has(recipe.title) || [...found.values()].some((r) => r.file === file)) {
        report(`left out, "${recipe.title}" is there twice`, f.path);
        continue;
      }
      found.set(recipe.title, {
        recipe,
        file,
        from: f.path,
        at: `${f.changedAt.slice(0, 19)}Z`,
      });
    }
    if (found.size === 0) throw new ProducerError("The source has no recipe.");

    // Second pass: write the pages, now that every link has a target.
    const files: Record<string, FileContent> = {};
    const folders = new Map<string, string[]>();
    for (const { recipe, file, from, at } of found.values()) {
      const parts: string[] = [];
      if (recipe.picture) {
        const picture = path.posix.join(path.posix.dirname(from), recipe.picture);
        if (source.has(picture)) {
          files[picture] = source.copy(picture);
          parts.push(`![${recipe.title}](${encodeURI(link(file, picture))})`);
        } else report(`the picture ${recipe.picture} is missing`, from);
      }
      parts.push(recipe.steps.map((step, n) => `${n + 1}. ${step}`).join("\n"));
      const others = (recipe.goesWith ?? []).map((name) => {
        const other = found.get(name);
        if (!other) report(`"${name}" is no recipe and stays text`, from);
        return other ? `[${name}](${link(file, other.file)})` : name;
      });
      if (others.length > 0) parts.push(`Goes with ${others.join(", ")}.`);

      const by = ACTORS[recipe.by ?? ""] ?? author ?? `${NAME}/${VERSION}`;
      files[file] = page(
        {
          type: "Recipe",
          title: recipe.title,
          description: recipe.summary,
          tags: [recipe.category.toLowerCase()],
          generated: { by, at },
        },
        parts.join("\n\n"),
      );
      const text = recipe.summary ? ` - ${recipe.summary}` : "";
      const lines = folders.get(recipe.category) ?? [];
      lines.push(`* [${recipe.title}](${path.posix.basename(file)})${text}`);
      folders.set(recipe.category, lines);
    }

    const top: string[] = [];
    for (const [category, lines] of [...folders].sort(([a], [b]) => (a < b ? -1 : 1))) {
      const folder = slugify(category);
      files[`${folder}/index.md`] = `# ${category}\n\n${lines.join("\n")}\n`;
      top.push(`* [${category}](${folder}/index.md)`);
    }
    const head = { okf_version: "0.3", title: title ?? "Recipes" };
    files["index.md"] = page(head, top.join("\n"));
    return [{ id: id ?? "recipes", files }];
  },
};
```

The second is `apps/recipes/main.mts`. It gives the converter its command
line.

```ts
import { runConverter } from "@okfmono/okf-producer/command";
import { recipes } from "./converter.mts";

const options = { command: "node apps/recipes/main.mts" };
process.exitCode = await runConverter(recipes, process.argv.slice(2), options);
```

Try it.

```bash
node apps/recipes/main.mts publish --source apps/recipes/example --target <empty-folder>
```

The output says that "Radishes" is no recipe and stays text. The bundle has
no finding.

# What it does, and why

**Two passes.** The first pass gives each recipe its address. Only the second
one writes pages. A link to a recipe that comes later in the list would have
no target otherwise.

**Folders.** The category becomes a folder with an `index.md` of its own. The
`index.md` at the top lists the folders. The contents beside each page come
from these files, in the order you write.

**Values as JSON.** JSON is valid YAML. So `JSON.stringify()` writes every value
safely, also a title with a colon or a quote.

**Links are relative.** The bundle can stand at any address, so a link names
the way from one page to the other. The viewer finds the pages that link here
by itself.

**Pictures are copied, not read.** `source.copy()` names the file, and the
framework takes its content later. This works for large files too.

**Provenance only when it is known.** `generated` says who wrote the page and
when. `ACTORS` translates a name into an actor of OKF. Without a name the
`--author` of the command line counts, and at the end the converter itself.
The time comes from the source, never from the clock.

**Stop or report.** A broken file stops the run with a `ProducerError`,
because a page would be missing without it. A viewer then keeps its last
state. A small loss, such as a missing picture, is reported, and the rest goes
on.

# Keys that pay off

| Key | What the reader gets |
| --- | --- |
| `type` | a filter and the cloud of types. The only key OKF asks for |
| `title`, `description` | the heading, and the text in lists and search results |
| `tags` | the tag cloud and a filter |
| `resource` | a link to the thing itself, such as its website |
| `generated` | who wrote it, and when it last changed |
| `verified` | the badge "Human-reviewed", as a list of `by` and `at` |
| `sources` | what the page rests on |
| `status`, `superseded_by` | a notice on a page that is `deprecated`, with its successor |
| `stale_after` | a notice when a review is due |

Everything else of your source can go along under a key that starts with
`x-`. Both converters of the repository keep the original properties under
`x-origin-properties`. The viewer shows such keys to readers, so think of what is
in them.

# Reading paths

A page of the type `OKF-Map` leads readers through other pages in an order of
its own. Its text is a list of links, with headings as groups. If your source
knows such an order, or a second way to sort, write a map. The converter for
CSV files makes one for each entry under `maps`.

# Lasting ids

When your source has a key that never changes, give it to the page as a
concept id.

```yaml
x-okf-scp:
  version: "0.2"
  id: urn:example:recipes:4711
```

Comments and links by the id then follow the page to a new address. The bundle
"OKF Structured Concept Profile" describes the form of an id.

# Next

Write down what you expect of the result, and let the computer check it on
every change. [Test a converter](test-a-converter.md) does this with the
recipes.
