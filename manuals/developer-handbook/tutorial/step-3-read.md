---
type: Tutorial
title: Step 3, show the pages
description: A website in Next.js shows the bundles of the index, with contents, search, images and the provenance of every page.
tags: [tutorial, website, react, nextjs]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:15:00Z" }
---

# What you get

The index of [step 2](step-2-search.md) already knows every page and every
link. In this step a website reads it. The command line stays, because
`sync` still fills the index.

```bash
cd tutorial/step-3-read
node wiki.ts sync
npm run dev
```

The wiki then runs at `http://localhost:3000`.

![The start page of the wiki, with one tile per bundle](../images/step-3-home.png)

Two packages join. `@okfmono/okf-react` brings the components and their
style sheet, `@okfmono/okf-styles` the fonts. The website itself is an
application in [Next.js](https://nextjs.org) with
[Tailwind CSS](https://tailwindcss.com).

# Set up Next.js

Your `package.json` gets the two packages, Next.js, React and Tailwind CSS.
Copy the list from `tutorial/step-3-read/package.json`. The files
`postcss.config.mjs` and `tsconfig.json` come from there too. Then run
`npx npm@11 install` in the root.

The packages are TypeScript source, so `next.config.ts` names them under
`transpilePackages`. SQLite is the exception. It is a native module and
stays outside the build:

```ts
  serverExternalPackages: ["better-sqlite3"],
```

# Tell the index where pages lie

The packages do not know the addresses of your website. One line more in
`configureIndex()` tells them, and every link follows it:

```ts
    bundleHref: (bundle) => `/read/${bundle}`,
```

A website runs for a long time, and `wiki.json` can change meanwhile. The
line for the files of the bundles now reads the list anew each time. So a
source you add later opens after the next `sync`, without a restart:

```ts
    bundleRoot: (bundle) => bundleRootOf(readSources(), options)(bundle),
```

Next.js starts at no single place where you could call `openLibrary()`. So
the pages get the index from one module, `app/library.ts`, which calls it
first:

```ts
import { openLibrary } from "../src/library.ts";

// Every page imports the index from here, so it is configured before the first query.
openLibrary();

export * from "@okfmono/okf-index/read";
export * from "@okfmono/okf-index/view";
export { search } from "@okfmono/okf-index/search";
```

# Show a page

One file shows every page of every bundle,
`app/read/[bundle]/[[...route]]/page.tsx`. It looks the address up in the
index:

```tsx
async function find(params: Props["params"]) {
  const { bundle: slug, route = [] } = await params;
  const bundle = getBundle(slug);
  const page = bundle && pageByRoute(slug, decodeSegments(route));
  return page ? { bundle, page } : notFound();
}
```

The address never becomes the path of a file. Whoever types `../` into it
gets the page for "not found" and nothing else.

`OkfMarkdown` turns the text into HTML. It asks your application where a
link and an image lead:

```tsx
              page: (file, fragment) => pageHref(view, file, fragment),
              media: (file) => mediaView(view, file),
```

The page shows the title itself. Many texts begin with the same title as a
heading, so `bodyWithoutTitle()` takes it out before.

Around the text stand `ReadingLayout` with the contents, `Breadcrumbs` and
`PageNeighbours` with the page before and after. The badge under the title
says whether a person has reviewed the page. A click on it opens the
`ProvenancePanel`, so the two belong together.

![A page of the Team Handbook with its contents and its provenance](../images/step-3-page.png)

Every component gets its words as `t`. `okfEn` holds the English ones, and
`okfDe` in `@okfmono/okf-react/labels-de` the German ones.

# Serve the images

The images of a bundle lie outside `public/`, so Next.js does not serve
them. `app/media/[bundle]/[...file]/route.ts` does, and only what the index
lists:

```ts
  const media = getMedia(slug, decodeSegments(file));
  if (!bundle || !media?.type) return notFound();
```

A bundle can come from a stranger, and an SVG file can carry a script. The
header `content-security-policy` keeps it from running:

```ts
      "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
```

# Search

The search of the command line and the one of the website call the same
function. `SearchHits` shows what it finds:

```tsx
          <SearchHits hits={result.hits} t={okfEn} />
```

# Give it your look

The components take their colors from tokens. `app/globals.css` loads the
style sheet and then sets the tokens it wants to change:

```css
@import "tailwindcss";
@plugin "@tailwindcss/typography";
@import "@okfmono/okf-react/styles.css";
@import "@okfmono/okf-styles/fonts.css";
```

```css
  --color-okf-accent: oklch(46% 0.1 155);
  --color-okf-accent-hover: oklch(38% 0.09 155);
  --color-okf-accent-soft: oklch(93% 0.04 155);
```

These lines make the links and the marks of the search green. Change the
number `155` to `30` in all three and they turn red.

# Try it

Open the wiki, search for `relase` and follow the first hit. Then change a
page of the handbook and run `node wiki.ts sync` in a second terminal. The
next page you open shows the change, without a restart.

For daily use build the website once and start it with `npm run build` and
`npm run start`. It has no sign-in yet, so everyone who reaches the address
can read. Keep it on your own computer until step 5.

In the root of the repository `npx vitest run tutorial/step-3-read` runs
the tests of the step.
