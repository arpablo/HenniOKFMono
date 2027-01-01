---
type: Guide
title: Examples of rules in code
description: Four complete rules with their checks, for pictures, sections, links and titles, and where to look for more in the repository.
tags: [rules, findings, examples, packages]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

Each example has the two files of [Write a rule in code](write-a-rule-in-code.md), the
rule and its check. Add a line for each of them in `rules.ts` and `checks.ts`, as in step
3 there.

# Pictures without an alternative text

Somebody who cannot see a picture needs its alternative text, the words in the square
brackets. `facts.images` holds every picture in the text with its line.

`packages/okf/src/rules/pictures.ts`

```ts
import type { RuleModule } from "./module.ts";

/** What a picture in the text needs. */
export const picturesRules = {
  id: "pictures",
  at: "bundle",
  rules: [
    {
      code: "picture-without-text",
      severity: "warning",
      source: "application",
      label: { en: "Picture without a text", de: "Bild ohne Alternativtext" },
    },
  ],
} as const satisfies RuleModule;
```

`packages/okf/src/checks/pictures.ts`

```ts
import { picturesRules } from "../rules/pictures.ts";
import { checkModule } from "./module.ts";

/** Pictures whose alternative text is empty. */
export const pictures = checkModule(picturesRules, ({ pages }, report) => {
  for (const p of pages) {
    for (const image of p.facts.images) {
      if (image.alt.trim() !== "") continue;
      report(
        "picture-without-text",
        p.file,
        `The picture ${image.value} has no alternative text.`,
        image.line,
      );
    }
  }
});
```

A page can have several findings of one rule. The line leads the author to the right
picture.

# A section that has to be there

A procedure should say what can go wrong. `facts.level2` holds the headings that begin
with `##`, each with its text and its line.

`packages/okf/src/rules/procedures.ts`

```ts
import type { RuleModule } from "./module.ts";

/** What a procedure needs. */
export const proceduresRules = {
  id: "procedures",
  at: "bundle",
  rules: [
    {
      code: "procedure-without-safety",
      severity: "warning",
      source: "application",
      label: { en: "No section Safety", de: "Abschnitt Safety fehlt" },
    },
  ],
} as const satisfies RuleModule;
```

`packages/okf/src/checks/procedures.ts`

```ts
import { proceduresRules } from "../rules/procedures.ts";
import { checkModule } from "./module.ts";

/** Procedures without the heading "## Safety". */
export const procedures = checkModule(proceduresRules, ({ pages }, report) => {
  for (const p of pages) {
    if (p.kind !== "concept" || p.frontMatter?.type !== "Procedure") continue;
    if (p.facts.level2.some((heading) => heading.value === "Safety")) continue;
    report("procedure-without-safety", p.file, "The section Safety is missing.");
  }
});
```

Something that is missing has no line, so `report` gets none. The front matter comes as
the author wrote it. Ask with `?.`, because a page can have none.

# Pages nobody links to

A page without a link to it is hard to find. This check looks at all pages twice. First it
collects where the links lead, then it names the concepts that are left over.

`packages/okf/src/rules/orphans.ts`

```ts
import type { RuleModule } from "./module.ts";

/** How a page is reached. */
export const orphansRules = {
  id: "orphans",
  at: "bundle",
  rules: [
    {
      code: "orphan-page",
      severity: "info",
      source: "application",
      label: { en: "Page nobody links to", de: "Seite, auf die nichts verweist" },
    },
  ],
} as const satisfies RuleModule;
```

`packages/okf/src/checks/orphans.ts`

```ts
import { orphansRules } from "../rules/orphans.ts";
import { checkModule } from "./module.ts";

/** Concepts no other page of the bundle links to. */
export const orphans = checkModule(orphansRules, ({ pages }, report) => {
  const linked = new Set<string>();
  for (const p of pages) {
    for (const { decision } of p.links) {
      if (decision.render === "page" && decision.file !== p.file) linked.add(decision.file);
    }
  }
  for (const p of pages) {
    if (p.kind !== "concept" || linked.has(p.file)) continue;
    report("orphan-page", p.file, "No other page links to this page.");
  }
});
```

`links` holds each link with the decision where it leads. You need not resolve a path
yourself. A link of a page to itself does not count here.

# Two pages with the same title

In the results of a search nobody can tell two pages with one title apart. The check
remembers the first page of each title.

`packages/okf/src/rules/same-titles.ts`

```ts
import type { RuleModule } from "./module.ts";

/** Titles that stand for more than one page. */
export const sameTitlesRules = {
  id: "same-titles",
  at: "bundle",
  rules: [
    {
      code: "same-title",
      severity: "warning",
      source: "application",
      label: { en: "Title used twice", de: "Titel doppelt vergeben" },
    },
  ],
} as const satisfies RuleModule;
```

`packages/okf/src/checks/same-titles.ts`

```ts
import { sameTitlesRules } from "../rules/same-titles.ts";
import { checkModule } from "./module.ts";

/** Concepts whose title another concept has already. */
export const sameTitles = checkModule(sameTitlesRules, ({ pages }, report) => {
  const first = new Map<string, string>();
  for (const p of pages) {
    if (p.kind !== "concept") continue;
    const key = p.title.trim().toLowerCase();
    const other = first.get(key);
    if (other === undefined) first.set(key, p.file);
    else report("same-title", p.file, `The title "${p.title}" also belongs to ${other}.`, 1);
  }
});
```

The text names the other page, so that the author does not have to look for it. Pages come
in the order of their paths, so the finding always stands at the same page.

# Examples in the repository

| Module | What to learn from it |
| --- | --- |
| `checks/log-files.ts` | several rules in one module, with the line of each heading |
| `checks/footnotes.ts` | the line of a place that can stand in two lists |
| `checks/links.ts` | codes of other modules, named in the third argument of `checkModule()` |
| `checks/vocabulary.ts` | rules of an extension that an admin can switch off |
