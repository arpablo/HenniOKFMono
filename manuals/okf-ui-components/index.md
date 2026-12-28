---
okf_version: "0.3"
title: UI components of the OKF Viewer
description: "A reference of the React components the OKF Viewer is built from. What each one shows, the props it takes, the classes it carries, and how the style variants OKF, Playground, Rhino, Cortex and Cookbook give the same markup five looks."
license: Apache-2.0
---

# UI components of the OKF Viewer

![A steel tray on a walnut base with compartments of steel blocks shaped like a button, a switch, a slider, a magnifier and a card, one block lifted above its empty slot](images/photo-components.jpg)

The OKF Viewer has no outside component library. Its interface is built
from its own React components and one shared style sheet. Most of the
components live in the package `@okfmono/okf-react`, so that every
application in the Open Knowledge Format can use them. A few belong to the
viewer alone and live in `apps/bundle-viewer/src/components/`.

This bundle is written for developers who change the interface or build
another application on the packages. It describes the components as they
are in the code. The code stays the authority. Where this bundle and a
component disagree, the component is right and this bundle gets an update.

Each reference page ends with pictures of its components, taken from the
running viewer, once in the style variant OKF and once in Playground.

# How the interface is built

* [Overview](overview.md) - How the components are organised, how they get their data and their words, which run in the browser, and why there is no component library.
* [Style sheet and tokens](styling.md) - The shared style sheet for Tailwind CSS 4, its tokens named okf, and the rules for the class names okf-*.
* [Style variants](style-variants.md) - How OKF, Playground, Rhino, Cortex, Cookbook and custom variants restyle the same markup through tokens, attributes on html and rules of their own.
* [Making a layout](layouts.md) - How to add a layout to the OKF Viewer as a folder with values, pictures and rules, and what the check of a layout asks for.

# The components

* [Reading a page](reading.md) - The reading view, the panel of a page, the Markdown renderer, navigation, the head of a page, embeds and hazards.
* [Trust and concepts](trust-and-concepts.md) - Badges, banners and the provenance panel, the tier badge, the panel of a concept under the Structured Concept Profile and the contract card.
* [Search](search.md) - The search field of the header, the choice of where to search and the parts of the search page.
* [Tags and graph](tags-and-graph.md) - The tag cloud, the cloud of the types, the pages of a tag and the graph of a bundle or of one page.
* [Findings, sources and status](findings-and-sources.md) - The findings of the reading core in their views, the list of sources and the rows of the status page.
* [Accounts and settings](accounts-and-settings.md) - Signing in, the own account, the user management, the header menu, the forms of folders and sources and the choice of a style variant.
* [Comments and ratings](comments-and-ratings.md) - The comment mode, the list of all comments, the stars of a page and the favorites.
* [Components of the viewer](viewer-components.md) - The components that belong to the OKF Viewer alone, such as the tiles of the start page, the start page of a bundle and the reading page.
* [Helpers and icons](helpers.md) - Icons, labels, languages, instants and the small modules the components share.
