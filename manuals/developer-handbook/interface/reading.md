---
type: Reference
title: Reading a page
description: "The components that show a page of a bundle. The reading view with its contents and drawer, the panel of a page, the Markdown renderer, the navigation, the head of a page, embeds, safety messages and the image viewer."
tags: [components, reading, markdown, navigation, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-02T15:30:00Z" }
---

# The frame of the reading view

**`ReadingLayout`** (`reading-layout.tsx`, client) is the frame of a
reading page. On wide screens the table of contents stands in a column on
the left that folds to a strip. On narrow screens it opens as a drawer
from the reading bar. The panel of the page stands on the right.

The contents keep how far they were scrolled from page to page. Where the
current page would be out of view, the column and the drawer scroll to it.
The window does not move.

| Prop | What it is |
| --- | --- |
| `sections` | the table of contents, `TocSectionView[]` from `tableOfContents()` |
| `bundleTitle`, `shortTitle`, `bundleHref` | the bundle in the reading bar |
| `current` | the number of the page and the count of pages, or null |
| `chapter` | the chapter the page stands in, shown after the bundle |
| `storageKey` | where the browser keeps what is folded |
| `foldable` | whether sections fold. Only what holds the current page is open at first. |
| `aside` | what stands above the contents, in the column and in the drawer |
| `panel` | `details`, `graph`, optional `relationships` and `technical`, and `PagePanelLabels` |
| `wide` | the page takes the whole width beside the contents, such as a graph |
| `labels` | `ReadingLayoutLabels`, as strings |

**`PageHead`** (`page-head.tsx`, client) is the head of a page. It stays
below the header while the text scrolls, and its button folds it to a line
with the title. The browser keeps that choice for every page. Where the text
would keep less than 40 percent of the window, the head scrolls away and
then stands as the line by itself. The button then lays it over the text.
What lies behind it stays within reach, since a jump and a page turned by
the keyboard stop below it.

| Prop | What it is |
| --- | --- |
| `title` | the title of the page, its first heading |
| `above` | what stands above the title, such as the breadcrumb |
| `children` | what stands below the title, such as tags, description and actions |
| `labels` | `PageHeadLabels`, the word on the button and its full name for both states |

It sets `--okf-page-head-height` on the root element to the height it
covers. The style sheet adds it to `scroll-margin-top` of what a link in the
text can lead to.

**`PagePanel`** (`page-panel.tsx`, client) is the panel on the right. It
shows Overview and Connections, plus Technical when supplied. The arrow
keys move between tabs. Home and End select the first and last tab.
Each view keeps its own scroll position. The panel opens from the right.
From the width `PAGE_PANEL_STAYS` (64rem) on, it stays open when the reader
moves to another page, below it closes. From the width
`PAGE_PANEL_WIDE` (90rem) on, it can be pinned and then stands as a column.
It keeps the chosen view, the unfolded parts and the place scrolled to from
page to page. **`KeptDetails`** (`kept-details.tsx`, client) is a `<details>`
that is kept that way under the name `fold`. What `graph` holds stands
first in Connections. **`PagePanelLink`** is a link there to another view of
the same page, such as its graph. On a phone it closes the panel.
**`PagePanelButton`** opens the panel and shows the number of open
comments on the concept when it gets `counts`.

The state of the panel is shared through hooks in `page-panel-state.ts`,
such as `usePagePanel`, `openPagePanel`, `closePagePanel`,
`pinPagePanel`, `openThread` and `revealElement`. Other components, such
as the comment mode, use them to open the panel at a place.

# The body of a page

**`OkfMarkdown`** (`markdown.tsx`) renders the body of a page. It takes
`text` and a `RenderContext`, which holds everything that depends on the
bundle and the application.

| Field of `RenderContext` | What it is |
| --- | --- |
| `file`, `files` | the file of the page, from which relative links resolve, and the files of the bundle |
| `page` | the address of a page by its file and fragment, or null |
| `media` | a file the media route serves, as `MediaView`, or null |
| `citations`, `sourceLabels` | the footnotes and the labels of the source rows |
| `sanctionedLine` | where a sanctioned computation block starts |
| `elementIds` | whether the places of the body get element IDs, on by default |
| `iconHeight` | up to which height in pixels an image in a sentence is an icon, 64 by default and none with 0 |
| `webImages` | whether an image on another server is loaded from there, off by default. Without it its description stands in its place |
| `warningBlocks` | whether a fenced block `warning` is shown as a safety message |
| `embed` | a function that sets an embed in, or null to keep the link |
| `brokenEmbed` | a function that says what stands in the place of an embed without a target, or null to keep the link |
| `plainBrokenLinks` | whether a link without a target is plain text, without its mark |
| `headingShift` | how far headings move down, for a text set in |
| `footnotesLevel` | the level of the heading over the footnotes, 2 by default |
| `idPrefix` | what stands before every element ID and the anchors to them, where a page shows several texts |
| `labels` | `RenderLabels` |

A small image beside words in a sentence, or in a cell of a table, stands
in its line as an icon with the class `okf-image--icon`. Small means at most
`iconHeight` pixels high, 64 by default (`ICON_HEIGHT` of `icon-height.ts`).
Every other image is a block. An icon taller than 64 pixels also gets
`okf-image--shrunk`, and a click opens it large.

It knows the alerts of GitHub (`ALERT_KINDS`). A link that does not
resolve gets `okf-link--broken`, an outside link `okf-link--external`. The
functions `headingId` and `placeId` give the element IDs that comments and
anchors point to.

**`Heading`** (`heading.tsx`) is a heading of any `level`. HTML ends at
`h6`, so a deeper one is an `h6` with its level in `aria-level`. A heading
to which a script moves the focus takes `tabIndex={-1}`.

**`ImageViewer`** (`image-viewer.tsx`, client) is rendered once in the
layout. It finds the images that `OkfMarkdown` writes
(`.okf-content img.okf-image` without the icons that are not shrunk, or `selector`). A click, Enter or Space
opens an image large in a modal dialog. Escape, a click or the button
closes it, and the focus returns to the image. A link to an image of the
bundle carries `data-okf-image` and opens the same way (`VIEWER_LINKS`).
With Cmd, Ctrl, Shift or Alt held it stays an ordinary link. Going to another
page closes the dialog.

# Navigation

All four come from `navigation.tsx`. `RelatedPages` takes a list of
`RelatedPage`, which the application chooses. The others take the data of
`pageNavigation()` and `tableOfContents()` of `@okfmono/okf-index/view`.

| Component | What it shows | Props |
| --- | --- | --- |
| `Breadcrumbs` | where the reader stands, from the library through the folders to the page | `navigation`, `place`, `t` |
| `PageNeighbours` | previous and next page in the order of the outline, with the number of the page | `navigation`, `t` |
| `RelatedPages` | up to a few pages close in meaning, each with its title and description, and its path where two share a title. Nothing without pages. | `pages`, `t` |
| `TableOfContents` | the contents of a bundle, the current page marked with `aria-current` | `sections`, `t` |

**`PageTurn`** (`page-turn.tsx`, client) makes the page turn like a leaf when
a reader follows `PageNeighbours`. It stands around the whole view of a
page, with no element between it and the route, and the page inside has the
class `okf-page`. The links are `TurnLink` with a `direction`. The leaf
rolls away from its lower corner like paper, on the pictures of a view
transition. `page-curl.ts` computes the crease and gives the paper the
background of the page, so a layout needs no rule of its own for it. With `still`, or
without `PageTurn`, the links work as any other.

**`Unfold`** (`unfold.tsx`, client) shows its children while `open` is true.
They swing open from their upper edge and fold again before they leave the
page. With `still` they open and close at once. Both components leave the
movement out for a reader who asked for reduced motion.

# The head and the details of a page

| Component | Module | What it shows | Main props |
| --- | --- | --- | --- |
| `HeadLine` | `head-line.tsx` | type, resource, keywords and "Last changed" of a concept, or the note of another kind of page | `page`, `lookup`, `locale`, `language`, `tagHref`, `typeHref`, `t` |
| `PageTags` | `tags.tsx` | the type and the tags of a page as chips under its title | `tags`, `href`, `type`, `t` |
| `CompactMarkers` | `markers.tsx` | tier, draft, deprecated, unknown status and due for review as small pills, used in lists | `markers`, `t` |
| `AllFrontMatter` | `front-matter.tsx` | the raw front matter as code, in a closed disclosure | `block`, `t`, `note` |
| `PathFieldView` | `path-field.tsx` | a resolved path field as a link, a file or text with its state | `field`, `lookup`, `t`, `label` |
| `LinkedFrom` | `linked-from.tsx` | the pages of the same bundle that link to this one, grouped by kind. On a deprecated page it reads "Still linked from". | `edges`, `page`, `deprecated`, `t` |

# Embeds and safety messages

**`EmbedFrame`** (`embed-frame.tsx`) frames a text set in from another
concept. Its first line names that concept as a link, with what a reader
should know of it, such as its badges and comments. It takes `file`,
`title`, `link`, `facts`, `labels` and `children`. **`EmbedViewSwitch`**
offers "Resolved" and "Source" as the buttons of one form. Its `action`
keeps the choice in the field `view`.

**`HazardBox`** (`hazard-box.tsx`) is a safety message as a box. It has
the signal word panel, the symbol of the hazard, the kind as its title and
the message.

| Prop | What it is |
| --- | --- |
| `level` | the level of the hazard, or null |
| `environment` | a message on harm to nature, which has no level |
| `signal` | the signal word an author wrote, used only without a level |
| `title` | the kind of the hazard, as text or a link |
| `sign`, `symbol` | the images of the sign and of the symbol |
| `labels` | `HazardLabels` |

The style sheet draws the box in the form the variant chose, through
`data-hazard-form` on `html`. **`CollapsibleHazards`** (client, no props)
turns the signal word panel of every box into a switch while
`data-hazards-collapsible` asks for it. Without JavaScript every safety
message stays open.

# How they look

Each component is shown twice, first in the style variant OKF and then in Playground. The pictures come from the running viewer on the example library. `npm run screenshots:components --workspace=apps/bundle-viewer` takes them anew.

## `ReadingLayout`

![ReadingLayout in the style variant OKF](../images/components/reading-layout.png)

![ReadingLayout in the style variant Playground](../images/components/reading-layout-playground.png)

## `PagePanel`

![PagePanel in the style variant OKF](../images/components/page-panel.png)

![PagePanel in the style variant Playground](../images/components/page-panel-playground.png)

## `PagePanelButton`

![PagePanelButton in the style variant OKF](../images/components/page-panel-button.png)

![PagePanelButton in the style variant Playground](../images/components/page-panel-button-playground.png)

## `OkfMarkdown`

![OkfMarkdown in the style variant OKF](../images/components/okf-markdown.png)

![OkfMarkdown in the style variant Playground](../images/components/okf-markdown-playground.png)

## `ImageViewer`

![ImageViewer in the style variant OKF](../images/components/image-viewer.png)

![ImageViewer in the style variant Playground](../images/components/image-viewer-playground.png)

## `Breadcrumbs`

![Breadcrumbs in the style variant OKF](../images/components/breadcrumbs.png)

![Breadcrumbs in the style variant Playground](../images/components/breadcrumbs-playground.png)

## `PageNeighbours`

![PageNeighbours in the style variant OKF](../images/components/page-neighbours.png)

![PageNeighbours in the style variant Playground](../images/components/page-neighbours-playground.png)

## `RelatedPages`

![RelatedPages in the style variant OKF](../images/components/related-pages.png)

![RelatedPages in the style variant Playground](../images/components/related-pages-playground.png)

## `TableOfContents`

![TableOfContents in the style variant OKF](../images/components/table-of-contents.png)

![TableOfContents in the style variant Playground](../images/components/table-of-contents-playground.png)

## `HeadLine`

![HeadLine in the style variant OKF](../images/components/head-line.png)

![HeadLine in the style variant Playground](../images/components/head-line-playground.png)

## `PageTags`

![PageTags in the style variant OKF](../images/components/page-tags.png)

![PageTags in the style variant Playground](../images/components/page-tags-playground.png)

## `CompactMarkers`

![CompactMarkers in the style variant OKF](../images/components/compact-markers.png)

![CompactMarkers in the style variant Playground](../images/components/compact-markers-playground.png)

## `AllFrontMatter`

![AllFrontMatter in the style variant OKF](../images/components/all-front-matter.png)

![AllFrontMatter in the style variant Playground](../images/components/all-front-matter-playground.png)

## `PathFieldView`

![PathFieldView in the style variant OKF](../images/components/path-field.png)

![PathFieldView in the style variant Playground](../images/components/path-field-playground.png)

## `LinkedFrom`

![LinkedFrom in the style variant OKF](../images/components/linked-from.png)

![LinkedFrom in the style variant Playground](../images/components/linked-from-playground.png)

## `EmbedFrame`

![EmbedFrame in the style variant OKF](../images/components/embed-frame.png)

![EmbedFrame in the style variant Playground](../images/components/embed-frame-playground.png)

## `EmbedViewSwitch`

![EmbedViewSwitch in the style variant OKF](../images/components/embed-view-switch.png)

![EmbedViewSwitch in the style variant Playground](../images/components/embed-view-switch-playground.png)

## `HazardBox`

![HazardBox in the style variant OKF](../images/components/hazard-box.png)

![HazardBox in the style variant Playground](../images/components/hazard-box-playground.png)

## `CollapsibleHazards`

![CollapsibleHazards in the style variant OKF](../images/components/collapsible-hazards.png)

![CollapsibleHazards in the style variant Playground](../images/components/collapsible-hazards-playground.png)
