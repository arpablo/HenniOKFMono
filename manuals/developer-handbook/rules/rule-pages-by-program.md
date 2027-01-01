---
type: Guide
title: Write rule pages with a program
description: Generate rule pages from a table, check each before it is written, and use the findings in a program of your own.
tags: [rules, findings, automation]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

# When it helps

One rule is written faster by hand. A program helps when the rules come from
somewhere else, such as a list of required fields that another team keeps. It works in
a clone of the repository ([Set up the repository](../start/setup.md)).

# From a table to rule pages

Make the folder `apps/my-rules` and save this as `apps/my-rules/main.mts`. The table at
the top says what each type needs.

```ts
import fs from "node:fs";
import path from "node:path";
import { RULE_KEY, readRule } from "@okfmono/okf/rule-pages";
import { slugify } from "@okfmono/okf/slug";

/** What each type needs. Replace it with your own source. */
const REQUIRED = [
  { type: "Recipe", field: "sources", severity: "warning" },
  { type: "Recipe", field: "description", severity: "info" },
  { type: "Ingredient", field: "description", severity: "warning" },
];

const target = process.argv[2];
if (!target) throw new Error("Name the folder for the bundle.");

const files: Record<string, string> = {};
const links: string[] = [];
for (const { type, field, severity } of REQUIRED) {
  const block = { severity, for: { type }, require: [{ field }] };
  // The same reader the viewer uses. A mistake stops the program, not the reader.
  const { problems } = readRule(block);
  if (problems.length > 0) throw new Error(`${type}, ${field}: ${problems.join(" ")}`);

  const title = `${type} without ${field}`;
  const text = `Every page of the type ${type} has the field ${field}.`;
  const file = `rules/${slugify(title)}.md`;
  files[file] = `---
type: OKF-Rule
title: ${JSON.stringify(title)}
description: ${JSON.stringify(text)}
${RULE_KEY}: ${JSON.stringify(block)}
---

Add \`${field}\` to the front matter of the page.
`;
  links.push(`* [${title}](${file}) - ${text}`);
}
files["index.md"] = `---
okf_version: "0.3"
title: My rules
---

# My rules

${links.join("\n")}
`;

for (const [file, text] of Object.entries(files)) {
  const to = path.join(target, file);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.writeFileSync(to, text);
}
console.log(`${links.length} rules written.`);
```

```bash
node apps/my-rules/main.mts <empty-folder>
```

- **JSON is valid YAML.** `JSON.stringify()` writes the block and the texts, so a colon
  or a quote does no harm.
- **The name of the file is part of the code.** `own:<bundle>/<page>` stays the same as
  long as the title does.
- **The program does not delete.** Remove the page of a rule that left the table, or
  write into an empty folder each time.

Then check a bundle with the new rules.

```bash
npm run check-bundle -- <path>/my-cookbook --rules <folder>
```

If your table lives in a file that changes often, make it a converter. The viewer then
fetches the rules by itself ([Write a converter](../converters/write-a-converter.md)).

# The findings in a program

`check-bundle` gives the findings as JSON with `--json`. In TypeScript,
`checkSources()` gives the same. Save this as `apps/my-rules/report.mts`.

```ts
import { checkSources } from "@okfmono/okf-producer/check";

const [bundle, rules] = process.argv.slice(2);
if (!bundle || !rules) throw new Error("Name the bundle and the bundle with the rules.");

const source = (id: string, directory: string) => ({
  kind: "directory" as const,
  id,
  directory,
  layout: "bundle" as const,
});
const { bundles } = await checkSources([source("bundle", bundle)], {
  rules: source("rules", rules),
});

const pages = new Map<string, string[]>();
for (const finding of bundles.flatMap((b) => b.findings)) {
  // Only a finding of a rule page has `own`, with the title of the rule.
  if (!finding.own) continue;
  const { title } = finding.own;
  pages.set(title, [...(pages.get(title) ?? []), finding.file ?? ""]);
}
for (const [title, files] of pages) console.log(`${title}: ${files.join(", ")}`);
```

```bash
node apps/my-rules/report.mts <path>/my-cookbook <folder>
```

It prints one line per rule with the pages that break it.
