---
type: Tutorial
title: Step 1, check a bundle
description: A command line that lists the pages of a bundle and says what is wrong with it, with one package and three small files.
tags: [tutorial, cli, findings]
generated: { by: claude-code/2.1.356, at: "2026-12-22T21:30:00Z" }
---

# What you get

Two commands. `list` names the pages of a bundle. `check` says what is
wrong with it and ends with an error when something serious is, so that a
build can stop there.

The finished code lies in `tutorial/step-1-check/`. It runs as soon as the
repository is installed, as [What you build](what-you-build.md) describes:

```bash
cd tutorial/step-1-check
node wiki.ts list ../handbook
```

```text
Team Handbook, 4 pages
  first-day.md  Your first day
  meetings.md  Meetings
  releases/release-checklist.md  Release checklist
  releases/rollback.md  Rolling back
```

# Read the bundle

One package does the reading, `@okfmono/okf`. Each of its modules has its
own import path. You need `readBundle()` from the module `bundle`:

```ts
const bundle = readBundle(folder, path.basename(path.resolve(folder)));
```

The first argument is the folder. The second is the name under which the
bundle appears, here simply the name of the folder. `readBundle()` never
changes a file and never refuses a bundle, however broken it is.

# List the pages

A bundle holds more than its content. Each folder has an `index.md` that
lists its pages, and `log.md` records what changed. OKF calls the pages with
content **concepts**, and `kind` tells them apart:

```ts
export function listPages(bundle: ReadBundle): string {
  const concepts = bundle.pages.filter((page) => page.kind === "concept");
  const lines = concepts.map((page) => `  ${page.file}  ${page.title}`);
  return [`${bundle.title}, ${concepts.length} pages`, ...lines].join("\n");
}
```

# Say what is wrong

Whatever does not follow OKF becomes a **finding**. It has a code, a text
and mostly a file and a line. The code decides how serious it is, which
`severityOf()` tells you: `error`, `warning` or `info`.

```ts
  const lines = bundle.findings.map((finding) => {
    const place = finding.line ? `${finding.file}:${finding.line}` : (finding.file ?? "bundle");
    return `  ${severityOf(finding.code)}  ${place}  ${finding.text}`;
  });
  const counts = countBySeverity(bundle.findings);
  const { conformant } = conformance(bundle.findings);
```

`conformance()` answers a narrower question, whether the bundle follows the
standard. Only a few codes count for it. A link to a missing page is worth
a hint, but it does not break the format.

# Put the commands together

`wiki.ts` reads the command and the folder, prints the answer and sets the
exit code:

```ts
if (command === "list") {
  console.log(listPages(bundle));
} else {
  const { ok, text } = checkBundle(bundle);
  console.log(text);
  process.exitCode = ok ? 0 : 1;
}
```

# Try it

The handbook is in order:

```text
$ node wiki.ts check ../handbook
Team Handbook follows OKF 0.3, errors: 0, warnings: 0
```

Now break something. Open `tutorial/handbook/first-day.md` and delete the
closing bracket in the line `tags: [onboarding, accounts]`. The check
names the file:

```text
Team Handbook does not follow OKF 0.3, errors: 1, warnings: 0
  error  first-day.md:1  The front matter is not readable YAML: missed comma between flow collection entries (5:1)
```

Put the bracket back. For a bundle with many mistakes at once, point the
command at `../../faulty-examples/faulty-okf`. That bundle breaks the rules
on purpose.

In the root of the repository `npx vitest run tutorial/step-1-check` runs
the tests of the step.
