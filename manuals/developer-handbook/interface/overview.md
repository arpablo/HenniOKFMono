---
type: Guide
title: How the interface is built
description: "How the components of the OKF Viewer are organised, how they get their data and their words, which of them run in the browser, and why the viewer has no outside component library."
tags: [components, architecture, react, overview]
generated: { by: claude-code/2.1.358, at: "2026-12-30T12:05:00Z" }
---

# Two places for components

The components stand in two places.

| Place | What lives there | Who may use it |
| --- | --- | --- |
| `packages/okf-react/src/` | 44 component modules, the labels in English and German and the shared style sheet `styles.css` | every application on the packages |
| `apps/bundle-viewer/src/components/` | the components of the OKF Viewer alone, such as its tiles, the start page of a bundle and the reading page | the viewer |

A component goes into the package when another application could show the
same thing. A component that knows the routes, the environment or the own
records of the viewer stays in the viewer. The packages receive such things
as arguments (`AGENTS.md`, "Layers").

# The package okf-react

`@okfmono/okf-react` shows what the index gives. These are the modules that an
application of your own needs first. [Step 3](../tutorial/step-3-read.md) of the
tutorial builds a website from them.

| Module | What it gives |
| --- | --- |
| `markdown` | `OkfMarkdown` renders the text of a page. |
| `reading-layout` | `ReadingLayout` is the page with contents, text and side column. |
| `navigation` | `Breadcrumbs` and `PageNeighbours` lead through a bundle. |
| `search-results` | `SearchHits` is the list of hits with their marks, `Paging` leads to the next ones. |
| `trust` | `ProvenancePanel` says where a page comes from. |
| `i18n` | The labels in English and German. |

The pages under [The interface](index.md) describe every component.

Each module of `@okfmono/okf-react` is imported by its own path, such as
`@okfmono/okf-react/navigation`. A new module needs its line in `exports`
of `packages/okf-react/package.json`. The package needs `next` and
`tailwindcss` as peer dependencies. It uses `next/link` for links and
`next/navigation` where a component moves to another address.

# Data comes in, queries stay out

A component takes data, not queries (determination Q in
`context/decisions.md`). The application reads the index and passes the
result. The function that gives the data is named in the comment of each
component. For example:

- `Breadcrumbs` and `PageNeighbours` take the result of `pageNavigation()`
  of `@okfmono/okf-index/view`.
- `LinkedFrom` takes the edges of `edgesTo()` and a function `page` that
  turns an id into a link.
- `TagCloud` takes the result of `tagCloud()` of `@okfmono/okf-index/tags`.

Addresses are also passed in, as functions such as `href`, `tagHref` or
`fileHref`. A component never builds an address of an application itself.
So the same component works under `/read`, under `/docs` or in another
application with other routes.

A form that changes something takes a server action as a prop. The action
is declared in the application with `"use server"` and calls the work of
`@okfmono/okf-next/actions`. The types of these props are named after the
module, such as `FolderAction`, `SourceAction`, `AccountAction`,
`ReadAction` and `RateAction`. Each takes the last state and the form data
and returns the next state.

# Words come in as labels

No component holds a word of the interface. The words stand in
`labels-en.ts` (`okfEn`, of the type `OkfLabels`) and `labels-de.ts`
(`okfDe`). A component takes them as the prop `t`, often only the part it
needs, such as `t: Pick<OkfLabels, "search">`. A new label goes into both
sets, English first. A test compares the two sets.

The viewer has its own words for what is not part of a package. They
stand in `apps/bundle-viewer/src/i18n/en.ts` and `de.ts`, of the type
`Texts`. Its components take them as `t: Texts`.

# Server and browser

A module without a directive renders on the server. It sends HTML and no
JavaScript. 27 modules of the package begin with `"use client"` and run in
the browser as well. These are the ones with state, such as the reading
layout, the panel of a page, the search field, the graph canvas, the
comment mode and every form.

Props cross from the server to the browser as plain data. A client
component therefore takes its words as strings, not as functions (determination W). That is why several of them have
a labels type of their own, such as `PagePanelLabels`,
`ReadingLayoutLabels`, `HeaderMenuLabels` or `EmbedLabels`. The server
fills them from `OkfLabels` before it renders.

Where a component can do without JavaScript, it does. The tables of
contents, the facets of the search and many panels are elements
`details` that open without a script. Dialogs are the element `dialog` of
the browser, which keeps the focus inside and closes with Escape. The
choice of the embeds and the choice of the language are forms that work
without a script.

# Why there is no component library

The decision of 2026-12-06 (decision 6) gave the package its own
components with one shared style sheet. Determination O added that the
markup carries semantic class names `okf-*`, not utilities. On
2026-12-20 the user decided against an outside component library such as
shadcn/ui (decision 107).

The second style variant shows what the choice brings. Playground changes
the look of the viewer with CSS alone, through the classes `okf-*` and the
attribute `data-style` on `html`
([Style variants](style-variants.md)). A library that writes utilities into
the markup would take those stable names away. Where the browser offers too
little, such as for a menu or a combobox, a single unstyled primitive,
such as one of Radix, may stand inside a component. It then carries the
classes `okf-*` like any other element.

# Adding a component

1. Decide on the place, the package or the viewer.
2. Give the component data and functions for addresses, never a query.
3. Put its words into both label sets.
4. Give its elements classes `okf-*` and write their rules in
   `packages/okf-react/src/styles.css`, reading only the tokens `okf`.
   `tests/styles.test.ts` compiles the style sheet.
5. For a module of the package, add its line to `exports`.
6. Check it in the shipped variants OKF, Playground, Hippo, Cortex, Cookbook and Terracotta. The browser tests
   in `apps/bundle-viewer/e2e/` run axe with the rules of WCAG 2.1 AA on
   every page.
