# The interface

![A steel tray on a walnut base with compartments of steel blocks shaped like a button, a switch, a slider, a magnifier and a card, one block lifted above its empty slot](../images/photo-components.jpg)

The viewer is built from its own React components and one shared style sheet. The
code stays the authority. Where a page and a component disagree, the component is
right and the page gets an update.

Each page on components ends with pictures from the running viewer, once in the
layout OKF and once in Playground.

# Pages

* [How the interface is built](overview.md) - How the components are organised, how they get their data and their words, and why there is no component library.
* [Style sheet and tokens](styling.md) - The shared style sheet for Tailwind CSS 4, its tokens named okf, and the rules for the class names okf-*.
* [Style variants](style-variants.md) - How the five shipped layouts and custom variants restyle the same markup.
* [Reading a page](reading.md) - The components that show a page of a bundle. The reading view with its contents and drawer, the panel of a page, the Markdown renderer, the navigation, the head of a page, embeds, safety messages and the image viewer.
* [Trust and concepts](trust-and-concepts.md) - The components that show how far a page can be trusted and what concept it is. Badges, banners, notices and the provenance panel, the tier badge, the panel of a concept under the Structured Concept Profile and the contract card.
* [Search](search.md) - The components of the search. The search field of the header with its suggestions, the choice of the folders and bundles to search, and the parts of the search page from the count to the paging.
* [Tags and graph](tags-and-graph.md) - The components that show a bundle from above. The tag cloud and the cloud of the types, the pages of a tag, and the graph of a bundle or of one page with its legend and list.
* [Findings, sources and status](findings-and-sources.md) - The findings of the reading core in their views, the list of sources and the rows of the status page.
* [Accounts and settings](accounts-and-settings.md) - The components for accounts and for the admin. Signing in and up, the own account, the user management, the header menu, the forms of folders and sources, and the choice and the editor of the style variants.
* [Comments and ratings](comments-and-ratings.md) - The components for comments and stars. The comment mode of a reading page with its places, bubbles and dialog, the list of all comments, the stars of a page and the favorites.
* [Components of the viewer](viewer-components.md) - The components that belong to the OKF Viewer alone and live in its own folder. The tiles and heads of the start page, the start page of a bundle, the reading page, the search of the header, the plugins and the pictures of Playground and Rhino.
* [Helpers and icons](helpers.md) - The small modules the components share. Icons, the two label sets, languages and formatting, placeholders filled with React nodes, and the shapes of media and lookups.
