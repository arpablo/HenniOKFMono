---
type: Tutorial
title: Write a rule in code
description: A new built-in rule in two small files, from its label to its test, shown with titles that end with a period.
tags: [rules, findings, tutorial, packages]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

# What you build

A rule that finds titles ending with a period. Every viewer that runs your code then
checks every bundle with it. A rule page could not do this, because it cannot look
inside a value.

You work in a clone on a branch of your own, as in
[Set up the repository](../start/setup.md). All rules live in `packages/okf`.

A rule has two parts in two files with the same name.

| File | What it says |
| --- | --- |
| `packages/okf/src/rules/titles.ts` | what the rule is, with its code, its severity and its name in two languages |
| `packages/okf/src/checks/titles.ts` | how to find the pages that break it |

They are apart because the names go to the browser, and the checks with the Markdown
parser do not.

# Step 1, describe the rule

Save this as `packages/okf/src/rules/titles.ts`.

```ts
import type { RuleModule } from "./module.ts";

/** How a title is written. */
export const titlesRules = {
  id: "titles",
  at: "bundle",
  rules: [
    {
      code: "title-ends-with-period",
      severity: "info",
      source: "application",
      label: { en: "Title ends with a period", de: "Titel endet mit Punkt" },
    },
  ],
} as const satisfies RuleModule;
```

- `id` is the name of the file. A module may hold several rules of one topic.
- `at: "bundle"` says that the check runs when all pages of a bundle are read.
- `code` is lowercase with hyphens. Readers filter by it, so it should not change later.
- `source` names the section of OKF for a rule of OKF, and `application` for your own.

# Step 2, write the check

Save this as `packages/okf/src/checks/titles.ts`.

```ts
import { titlesRules } from "../rules/titles.ts";
import { checkModule } from "./module.ts";

/** Titles that end with a period. */
export const titles = checkModule(titlesRules, ({ pages }, report) => {
  for (const p of pages) {
    if (p.kind !== "concept" || !p.title.endsWith(".")) continue;
    report("title-ends-with-period", p.file, `The title "${p.title}" ends with a period.`, 1);
  }
});
```

The check gets the bundle and a function `report`. You give it the code, the file, a
text in English and the line. TypeScript accepts only the codes of your module, so a
misspelt code does not compile.

A check changes nothing and never throws because of what stands in a bundle.

# Step 3, register both

In `packages/okf/src/rules.ts`, import the rules and add them to the list.

```text
import { titlesRules } from "./rules/titles.ts";

export const RULE_MODULES = [
  …
  titlesRules,
] as const satisfies readonly RuleModule[];
```

In `packages/okf/src/checks.ts`, do the same with the check.

```text
import { titles } from "./checks/titles.ts";

export const BUNDLE_CHECKS: readonly CheckModule[] = [
  …
  titles,
];
```

That is all the viewer needs. The page **Findings**, its filter, the list of rules in the
settings and the tool for agents take the name from the register.

# Step 4, try it

Make a bundle with such a title, or change one in a copy.

```bash
npm run check-bundle -- <path-to-a-bundle>
```

```text
  info    a.md:1  title-ends-with-period  The title "Salt." ends with a period.
```

# Step 5, test it

Save this as `packages/okf/test/titles.test.ts`. The first page breaks the rule and the
second one does not. A test needs both, since a rule that always complains would pass
with the first page alone.

```ts
import { afterAll, expect, it } from "vitest";
import { readBundle } from "@okfmono/okf/bundle";
import { cleanUp, makeBundle } from "../../../test-support/helpers";

afterAll(cleanUp);

it("finds a title that ends with a period, and no other", () => {
  const root = makeBundle({
    "index.md": "# Kitchen\n",
    "salt.md": "---\ntype: Note\ntitle: Salt.\n---\n",
    "pepper.md": "---\ntype: Note\ntitle: Pepper\n---\n",
  });
  const found = readBundle(root, "kitchen").findings.filter(
    (f) => f.code === "title-ends-with-period",
  );
  expect(found.map((f) => f.file)).toEqual(["salt.md"]);
});
```

```bash
npx vitest run packages/okf/test/titles.test.ts
```

# Step 6, complete it

The rule works now. These places want to know about it too, and a test reminds you of
most of them.

| Place | What to do |
| --- | --- |
| `context/findings.md` | add a row with the code, the severity and the label |
| `packages/okf/test/findings.test.ts` | add the code to the list of its severity |
| `faulty-examples/faulty-okf` | add a page that breaks the rule on purpose. In `tests/examples.test.ts`, add the code to the list of this bundle |
| `manuals/` and `examples/` | run `npm run check-bundle -- manuals`. Repair the pages your rule finds, or think again about the rule |
| `context/inventory/` | name the two new files and the test |

The last but one is a good trial. This very rule finds three articles in
`manuals/introducing-okf-viewer` whose titles end with a period on purpose. So it
serves as an example here and is not built in.

```bash
npm run check
```

# After that

[Before you open a pull request](../viewer/pull-request.md) says what else belongs to a
change. A running viewer has the rule after its next update, and it then reads every
bundle again. Say so to the people who run it, because a new rule can give their bundles
new findings overnight.
