---
type: Tutorial
title: Add a feature
description: What belongs to a new feature of the viewer, shown with a feature that exists. The code, a switch, words in two languages, tests and documentation.
tags: [features, extensions, tutorial]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# An example to follow

The reader for maps shows a whole map as one text. An admin can switch it off.
This page follows that switch through the code. The name of the feature is
`reader`, and the command below shows every place that knows it.

```bash
grep -rn '"reader"' apps/bundle-viewer/src apps/bundle-viewer/test
```

All paths on this page begin in `apps/bundle-viewer/` unless they name another folder.

# Step 1, decide on the place

[How the code is organised](../start/code-organisation.md) says which package or
folder a piece of code belongs to. Look into `context/inventory/` first. The
function you need may exist.

# Step 2, build it

A new page is a folder in `src/app/` with a `page.tsx`. It begins with
`loadLibrary()`, so that hidden bundles stay hidden
([How the viewer works](how-it-works.md)). A new component follows the steps in
[How the interface is built](../interface/overview.md#adding-a-component).

An address for programs is a `route.ts` in `src/app/`. It needs its entry in
`ROUTES` of `src/lib/contract.ts`. A test names a route that is missing there.

# Step 3, give it a switch

Not every feature needs one. A switch is right when a viewer may well do
without the feature.

1. Add the name to `FEATURE_IDS` in `src/lib/extensions.ts`, and a line in the
   comment above it.
2. Ask for it where the feature shows. The page answers 404, and the links to it
   are gone.

   ```ts
   import { featureActive } from "../lib/extensions";

   if (!featureActive("reader")) return null;
   ```

3. Add its name and its explanation to `extensionSettings` in `src/i18n/en.ts`
   and `src/i18n/de.ts`. The page **Viewer Configuration** then shows the switch
   by itself.

A new switch is on from the start, also in a viewer whose admin has switched off
others.

A **feature** changes only what the viewer shows. An **extension** changes what is
read from a bundle, such as a new type of page. It stands in
`packages/okf/src/extensions.ts`, and switching it builds the index anew.

# Step 4, find words for it

Every text stands in English and in German, English first. The words of the viewer
are in `src/i18n/`, those of the shared components in `labels-en.ts` and
`labels-de.ts` of `packages/okf-react/src/`. TypeScript reports a text that is
missing in one of the two languages.

# Step 5, tell people about it

| Place | What to add |
| --- | --- |
| `welcome.groups` in `src/i18n/en.ts` and `de.ts` | a line in the list of all features on the welcome page |
| `src/lib/install-guide.ts` | an answer in the question about the extras, when it has a switch. An AI reads this list when it installs the viewer |
| `manuals/okf-viewer-documentation/` | the page of the topic. With a switch also the page "Extensions" |

A page that you change gets a new time in `generated`, and the `log.md` of its
bundle a line.

# Step 6, test it

Write a test for the rule behind the feature in `test/`, and one in the browser in
`e2e/` for what a reader does with it. A test for a switch checks both states and
leaves the switch on at the end. Some tests count the switches, so their numbers
grow by one. [Test a change](tests.md) shows how to run them.

# Step 7, write down why

A decision that the next person would ask about goes into `context/decisions/`, with
its line in `context/decisions.md`. A new module gets its line in
`context/inventory/`.

Then go on with [Before you open a pull request](pull-request.md).
