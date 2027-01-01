---
type: Reference
title: Components of the viewer
description: "The components that belong to the OKF Viewer alone and live in its own folder. The tiles and heads of the start page, the start page of a bundle, the reading page, the search of the header, the plugins and the pictures of Playground and Hippo."
tags: [components, bundle-viewer, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-01T12:00:00Z" }
---

# Where they live

These components stand in `apps/bundle-viewer/src/components/`. They know
the routes, the library and the words of the viewer, so they stay out of
the packages. They take the words of the viewer as `t: Texts` from
`src/i18n/en.ts` and `de.ts`. Many of them carry Tailwind utilities beside
their classes `okf-*` ([Style sheet and tokens](styling.md)).

# The start page and the folders

| Component | Module | What it shows | Main props |
| --- | --- | --- | --- |
| `FolderGrid` | `tiles.tsx` | the tiles of the folders. A folder shows the image the admin set for it, else the photo of a folder, and nothing else (decision 97). | `folders`, `tree`, `images`, `bundles`, `label`, `t` |
| `BundleGrid` | `tiles.tsx` | the tiles of the bundles. A bundle shows its cover image, else its initials over the picture `bundle-tile` of the layout or over a drawn ground. | `bundles`, `label`, `t` |
| `TileSize` | `tile-size.tsx` | the slider for the size of the tiles, kept in a cookie. It stands inside a `TileArea`. | `step`, `label` |
| `TileArea` | `tile-size.tsx` | the part of a page whose tiles follow the slider | `step`, `className`, `children` |
| `Cover` | `tiles.tsx` | one cover, the image or the initials over the picture of the layout | `piece` |
| `Panorama` | `panorama.tsx` | the featured bundle or map as the head of the start page, the cover of the bundle under a dark veil with the title and the way into it | `featured`, `t` |
| `EmptyNotice`, `NotConfiguredNotice` | `notices.tsx` | the start page when no source gave a bundle, and the page when neither `OKF_LIBRARY` nor `OKF_BUNDLE` is set | `t` |

A tile is an image in 3:2, the kind, the name, a short accent rule, the
description and the extent. The image is decoration, the name names the
tile. The rules of the tiles, the covers and the heads stand in
`apps/bundle-viewer/src/app/home.css`.

# A bundle

**`BundleHome`** (`bundle-home.tsx`) is the start page of a bundle,
`/bundles/<slug>`. A head on a tinted band stands beside the cover. It holds the path
through the folders, the title, the description and the way to start or
go on reading. For the admin it also holds the switch that features the
bundle.
Below stand two columns. The wide one holds the contents as numbered
chapters, each map as a card, and the comments and plugins. The narrow one
holds the bundle in numbers, a search in the bundle and its views. It
takes `bundle`, `loaded`, `folders` and `t`.

**`FeatureToggle`** (`feature-toggle.tsx`, client) is the switch of the
admin on that page. It features the bundle on the home page of the
library, or takes it off, and saves at once. With `map` it does so for one
map, below the card of that map. **`FeatureSettings`**
(`feature-settings.tsx`) is the same choice as a form on `/settings`.

# A page

**`ReadingPage`** (`reading-page.tsx`) is a page of the bundle in the
reading view. It puts the parts of the package together in
`ReadingLayout` ([Reading a page](reading.md)). The bar of the bundle and
its folders stand above the contents. Then come the breadcrumb, the title
with its tags, the badges of trust, the notices, the findings of the
page, the body, and previous and next. The panel holds the details and
the local graph.

| Prop | What it is |
| --- | --- |
| `bundle`, `page` | the bundle and the page, or null for a page that is not there |
| `folders` | the folders the bundle stands in, each as its way from the top |
| `comments` | the stars and the comment mode below the page, rendered by the caller |
| `copyComments` | the open comments on the copies of the concept in other bundles |
| `map` | the route of the map chosen as the contents, or null for the folders |
| `embeds` | how the reader sees the embeds, what keeps the choice, and the comments on the concepts taken in |
| `locale`, `t` | language and words |

Around it stand a few helpers.

| Component | Module | What it does |
| --- | --- | --- |
| `Comments` | `comments.tsx` | the stars and, for an account that may comment, the comment mode below a page |
| `PageHazards` | `hazards.tsx` | the hazards of a page that its text does not embed, as boxes above its body, the gravest first |
| `embedder`, `embeddedPages` | `embeds.tsx` | the function that sets the embeds of a page in for the renderer, and the concepts a page takes in |

# A map as one text

The page `/bundles/<slug>/reader/<map>` shows the outline of a map with its
concepts to open in place. An index page has the same address with its own route,
and the root index the address without one. `openMap` of `src/lib/open-map.ts`
answers for both. It takes the outline of an index from `indexTree()` of
[okf-index](../packages/okf-index.md), so the e-book and the PDF work for it too.

| Component | Module | What it does |
| --- | --- | --- |
| `MapReader` | `map-reader.tsx`, client | the outline as headings of the right level, the buttons that open and close a concept, all at once too, and the links between the entries. It takes `entries`, `load`, `storageKey` and `labels`. |
| `MapConcept` | `map-concept.tsx` | one concept as `load` fetches it, read within the request as the visitor may see it |
| `ConceptText` | `concept-text.tsx` | the body of a concept with each of its safety messages once and nothing about it, its headings below the one of its entry |

The page `/bundles/<slug>/ebook/<map>` answers with the same map as an EPUB
file. `mapEbook` in `map-ebook.tsx` takes the elements of `ConceptText` apart
with `toMarkup` of `src/lib/ebook-markup.ts` and hands them to `writeEpub` of
`src/lib/epub.ts`. `toMarkup` knows server components without hooks, HTML and
`Link`. A component that runs in the browser stops the book with an error, so
none may stand inside `ConceptText`.

The page `/bundles/<slug>/print/<map>` shows the same book laid out in pages.
`mapBook` in `map-ebook.tsx` makes the book for both. `printDocument` of
`src/lib/print-document.ts` writes it as one HTML document without the frame of
the viewer, and `printStyles` of `src/lib/print-layout.ts` writes the size of
the paper, the margins and the type as a style sheet. In the browser
`public/print/print.js` waits for the fonts and images and lets Paged.js fill
the pages. Paged.js lies beside it as a file with its version in the name.

A `PrintLayout` holds the choices for these pages. `readPrintLayout` takes them
from the address, else from the cookie `okf-print` that `print.js` writes, else
from the default of the admin in `print.json` (`src/lib/print-default.ts`).
`writePrintLayout` turns a layout back into an address. The page
`/settings/print` shows `PrintLayoutForm`, whose sketch of two pages takes its
numbers from `sheet`, the function that also feeds the style sheet.

# Search, graph and tags

| Component | Module | What it shows | Main props |
| --- | --- | --- | --- |
| `HeaderSearch` | `header-search.tsx`, client | the search of the header. On a page of a bundle that bundle is chosen at first, on a folder that folder. | `texts`, `options`, `locale`, `t` |
| `BundleChoice` | `bundle-choice.tsx` | a form that picks a bundle for `/graph` and `/tags`, sent with GET | `bundles`, `active`, `action`, `all`, `hidden`, `t` |
| `GraphOptions` | `graph-options.tsx`, client | the boxes of the graph of a bundle for index files, the log and pages without links. A change takes effect at once. | `action`, `fields`, `options`, `labels` |
| `PageGraphStage` | `page-graph.tsx` | the graph of a page or of its bundle in place of the text (`?graph=page`, `?graph=bundle`), with the way to the other and back | `slug`, `page`, `graph`, `map`, `query`, `t` |
| `LanguageSwitch` | `language-switch.tsx` | EN and DE as the buttons of one form | `locale`, `t` |

# Plugins

| Component | Module | What it shows |
| --- | --- | --- |
| `PluginInstall` | `plugin-install.tsx`, client | the choice of an installation guide for a plugin |
| `SharePlugin` | `plugin-install.tsx`, client | sharing the current link of a plugin |
| `PluginAccess` | `plugin-access.tsx` | the MCP requirements of a download |

# The pictures of the layout and the welcome page

**`LayoutImage`** (`layout-image.tsx`) renders the picture of the layout
for one place, named by `place`, or nothing where the layout leaves the
place empty. With `own` it shows only a picture the layout brings itself.
`frame` and `children` go away with the picture. Its part in the browser is
**`LayoutPicture`** (`layout-picture.tsx`, client), which follows a preview
([Style variants](style-variants.md)).

**`PlaceLayout`** (`place-layout.tsx`) stands on every page of a folder or a
bundle. When the bundle or the folder has a layout of its own, it keeps
that layout on the way from page to page, through `PlaceStyle`
([Accounts and settings](accounts-and-settings.md)). It shows nothing itself.

**`AuthStage`** (`auth-stage.tsx`) puts the form for signing in, signing
up or a password as a card on the picture of the layout, with a link to
the welcome page below it
([Style variants](style-variants.md)).

**`WelcomeMotion`** (`welcome-motion.tsx`, client) gives the welcome page
its motion. Chapters appear while scrolling, images shift slightly, a bar
shows how far the page is scrolled and the figures count up. With
`prefers-reduced-motion` only the appearing stays. Without JavaScript
everything is visible.

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## `FolderGrid`

![FolderGrid in the style variant OKF](../images/components/folder-grid.png)

![FolderGrid in the style variant Playground](../images/components/folder-grid-playground.png)

## `BundleGrid`

![BundleGrid in the style variant OKF](../images/components/bundle-grid.png)

![BundleGrid in the style variant Playground](../images/components/bundle-grid-playground.png)

## `Panorama`

![Panorama in the style variant OKF](../images/components/panorama.png)

![Panorama in the style variant Playground](../images/components/panorama-playground.png)

## `BundleHome`

![BundleHome in the style variant OKF](../images/components/bundle-home.png)

![BundleHome in the style variant Playground](../images/components/bundle-home-playground.png)

## `FeatureToggle`

![FeatureToggle in the style variant OKF](../images/components/feature-toggle.png)

![FeatureToggle in the style variant Playground](../images/components/feature-toggle-playground.png)

## `FeatureSettings`

![FeatureSettings in the style variant OKF](../images/components/feature-settings.png)

![FeatureSettings in the style variant Playground](../images/components/feature-settings-playground.png)

## `ReadingPage`

![ReadingPage in the style variant OKF](../images/components/reading-page.png)

![ReadingPage in the style variant Playground](../images/components/reading-page-playground.png)

## `PageHazards`

![PageHazards in the style variant OKF](../images/components/page-hazards.png)

![PageHazards in the style variant Playground](../images/components/page-hazards-playground.png)

## `BundleChoice`

![BundleChoice in the style variant OKF](../images/components/bundle-choice.png)

![BundleChoice in the style variant Playground](../images/components/bundle-choice-playground.png)

## `GraphOptions`

![GraphOptions in the style variant OKF](../images/components/graph-options.png)

![GraphOptions in the style variant Playground](../images/components/graph-options-playground.png)

## `LanguageSwitch`

![LanguageSwitch in the style variant OKF](../images/components/language-switch.png)

![LanguageSwitch in the style variant Playground](../images/components/language-switch-playground.png)

## `LayoutImage`

OKF leaves this place empty. Here Playground, on a search without hits.

![The illustration of a search without hits in the style variant Playground](../images/components/layout-image-playground.png)

`Cover` stands in every tile. `HeaderSearch` looks like the [search field](search.md). The plugin components need an approved plugin, the notices need a library without bundles, and `WelcomeMotion` is motion only. These have no picture.
