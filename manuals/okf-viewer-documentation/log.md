# Update Log

## 2026-12-28
* **Update**: a small image in a sentence or in a cell of a table stands in its line, and an admin sets up to which height. [Extensions](admins/extensions.md), [Preparing a bundle](publishing/preparing-a-bundle.md) and [Finding and reading](guests/reading.md) say so.
* **Update**: [Finding and reading](guests/reading.md), [concepts](guests/concepts.md), [exploring](guests/exploring.md) and [comments](users/comments.md) explain the three views in Page details.
* **Update**: the reader for maps has a switch in Viewer Configuration. [Extensions](admins/extensions.md), [Maps](guests/maps.md) and [Settings](getting-started/settings.md) say so.

## 2026-12-27
* **Update**: the panel Page details shows the same on the previous and the next page, with the parts unfolded and the place scrolled to. [Finding and reading](guests/reading.md) says so.
* **Update**: a photo inside an SVG file shows also when the file is opened on its own, and an admin can switch that off. [Extensions](admins/extensions.md) says when that makes sense, and [Settings](getting-started/settings.md) names the switch.
* **Update**: ratings and related pages have a switch in Viewer Configuration, beside the five extensions. [Extensions](admins/extensions.md), [Ratings and favorites](users/ratings-and-favorites.md), [Finding and reading](guests/reading.md), [The tools](agents/tools.md), [The semantic search](agents/semantic-search.md) and [Settings](getting-started/settings.md) say so.
* **Update**: the reader of a map no longer opens index pages. [Maps](guests/maps.md) says so.
* **Update**: the settings pages Guests and Extensions are one page, Viewer Configuration, in the area Viewer. It has toggles, sections that fold, and explanations behind a question mark. [Extensions](admins/extensions.md), [Who sees what](admins/who-sees-what.md), [People and access](publishing/people-and-access.md), [Beyond plain OKF](publishing/beyond-plain-okf.md) and [Skills as plugins](agents/plugins.md) say so.
* **Update**: a hazard that a text takes in stands once, at its place in the text, also when its link leads to no page of the bundle. [Hazards](guests/hazards.md) says so.
* **Update**: the reader of a map shows each safety message once and a link without a target as plain text. [Maps](guests/maps.md) says so.
* **Update**: the reader shows a map as one text whose concepts open and close in place. [Maps](guests/maps.md) says how.
* **Update**: a map can stand in focus on the start page in place of a bundle. [The library](publishing/the-library.md) and [Maps](guests/maps.md) say so.
* **Update**: Rhino shows its own standard pictures for folders and bundles. [Layout and style](admins/layout.md) says so.
* **Update**: the page Sources lists every source in two lines, shows its details on a click, and opens the form for a new source with a button. [Sources](admins/sources.md) says so.
* **Update**: the viewer ships a fourth layout, Cortex. [Layout and style](admins/layout.md) and [Settings](getting-started/settings.md) describe it.

## 2026-12-26
* **Update**: the image and the source code bring a selection of the example bundles, and the library from GitHub fetches all of them. [Running it with Docker](getting-started/docker.md) and [Configuration](getting-started/configuration.md) say so.
* **Update**: the Compose files can run the converters for Obsidian and CSV files beside the viewer. [Running it with Docker](getting-started/docker.md) and [Settings](getting-started/settings.md) say so.
* **Update**: a map leads through the links of all its lists, no longer of the first only, and shows the headings over them as groups. A link in a text stays in the map when the map holds its target. [Maps](guests/maps.md) says so.

## 2026-12-25
* **Update**: the contents keep their place from page to page and show the current page. [Finding and reading](guests/reading.md) says so.
* **Update**: a converter turns a vault of Obsidian into a bundle, as a web service or into a Git repository. [Compared with Obsidian](publishing/compared-with-obsidian.md) says how.
* **Update**: `npm run check-source` checks a web service before an admin adds it. [Sources](admins/sources.md) says how.
* **Update**: a web service can be a source. It lists its bundles with a version for each, and its new bundles are seen by the admins only until an admin releases them. [Sources](admins/sources.md), [Who sees what](admins/who-sees-what.md), [Configuration](getting-started/configuration.md), [Settings](getting-started/settings.md) and [Sources and updates](publishing/sources-and-updates.md) say so.
* **Update**: a bundle without a cover shows two letters of its title over a standard picture of the layout. [Folders](admins/folders.md) and [Finding and reading](guests/reading.md) say so.
* **Update**: [Layout and style](admins/layout.md) names the bundle that shows how to make a layout.

## 2026-12-24

* **Update**: [Layout and style](admins/layout.md) says where developers read how to make a layout with pictures of its own.
* **Update**: both Compose files show every option of the viewer, the optional ones commented out. [Settings](getting-started/settings.md) and [Running it with Docker](getting-started/docker.md) say so.
* **Update**: the status page shows whether the semantic search (RAG) is on, with its library, its model and the pages that have vectors. [Status](admins/status.md) and [The semantic search](agents/semantic-search.md) say so.
* **Update**: the Compose file for your own computer passes on every setting of `.env` and fetches a newer image at each start with `up -d`. [Running it with Docker](getting-started/docker.md) and [Settings](getting-started/settings.md) say so.
* **Update**: the status page names the release that runs, with a link to its page on GitHub. [Status](admins/status.md) says so.
* **Update**: the semantic search runs with one of three models, chosen with `OKF_EMBEDDING_MODEL`. [The semantic search](agents/semantic-search.md) compares them, and [Settings](getting-started/settings.md) and [Agents and plugins](publishing/agents-and-plugins.md) name them.

## 2026-12-23

* **Update**: the status page shows how often the start page and the welcome page were opened each day, as numbers without names. [Status](admins/status.md) and [Updates and backups](getting-started/updates-and-backups.md) say so.
* **Update**: the pages for signing in, signing up and a password show a picture of the chosen layout from edge to edge. [Layout and style](admins/layout.md) says so, and [Your first ten minutes](getting-started/first-admin.md) shows it.
* **Update**: an AI that installs the viewer asks in plain words about devices, e-mail, private Git servers and new bundles too, and explains each line of the settings file. [Installing it in five minutes](getting-started/installing.md) says so, and [Settings](getting-started/settings.md) says what `OKF_TRUSTED_ORIGINS` does for another device with `npm run viewer`.
* **Update**: the plugin releases have a tile of their own in the settings, and the page leads to each plugin and its skills. [Skills as plugins](agents/plugins.md) and [Agents and plugins](publishing/agents-and-plugins.md) say so.
* **Update**: [Layout and style](admins/layout.md) describes the third shipped variant, Rhino, and [Settings](getting-started/settings.md) names `rhino` as a value of `OKF_STYLE`.
* **Update**: before an approval the viewer names each skill without a description, or with one that is too long. [Skills as plugins](agents/plugins.md) says so.

## 2026-12-22

* **Update**: an agent can write a comment on one section of a page, with `section` of `comment_on_page`. [The tools](agents/tools.md) and [Working rules](agents/working-rules.md) say so.
* **Update**: an agent connects itself with the instructions at the new address `/connect.md`, which adds the MCP server and loads the skills. The welcome page shows the sentence for it. [Connecting an agent](agents/connecting.md) and [Finding and reading](guests/reading.md) say so.
* **Update**: `read_page` names the related pages of a page to an agent, as readers see them below its text. [The tools](agents/tools.md), [Working rules](agents/working-rules.md) and [The semantic search](agents/semantic-search.md) say so.
* **Update**: a plugin with content of a hidden bundle stays missing after that bundle left the library. [Skills as plugins](agents/plugins.md) says so.
* **Update**: a plugin that takes a skill or a reference from a hidden bundle is missing for readers who may not see that bundle. [Who sees what](admins/who-sees-what.md) and [Skills as plugins](agents/plugins.md) say so.
* **Update**: an agent gets the skills of the approved plugins over MCP without installing one, and the new tool `read_skill` names every way to them. [Skills as plugins](agents/plugins.md), [The tools](agents/tools.md), [Extensions](admins/extensions.md) and [Agents and plugins](publishing/agents-and-plugins.md) say so.
* **Update**: an agent can look at the images of a page with the new tool `read_image`. [The tools](agents/tools.md), [Working rules](agents/working-rules.md) and [Agents and plugins](publishing/agents-and-plugins.md) say so.
* **Update**: after a change the viewer reads again only the bundles that changed. [Sources](admins/sources.md), [Status](admins/status.md) and [Sources and updates](publishing/sources-and-updates.md) say so.
* **Update**: `npm run check-bundle` lists the findings of a bundle without starting the viewer. [Preparing a bundle](publishing/preparing-a-bundle.md) says how.
* **Update**: `read_page` gives each section of a page its own web address. [The tools](agents/tools.md) and [Working rules](agents/working-rules.md) say so.
* **Update**: with the semantic search switched on, a page names related pages below its text. [Finding and reading](guests/reading.md), [The semantic search](agents/semantic-search.md) and [What readers get](publishing/what-readers-get.md) say so.
* **Update**: a restart keeps the search index when nothing changed. [Sources](admins/sources.md), [Status](admins/status.md), [Sources and updates](publishing/sources-and-updates.md) and [Settings](getting-started/settings.md) say so.
* **Update**: the search page corrects a mistyped word and, with the semantic search switched on, adds pages close in meaning. [Searching](guests/searching.md) and [The semantic search](agents/semantic-search.md) describe both. [Settings](getting-started/settings.md), [Running the viewer](publishing/running-the-viewer.md), [Agents and plugins](publishing/agents-and-plugins.md) and the [Glossary](glossary.md) say that the semantic search serves readers too.
* **Update**: the settings stand in five areas under a box with what needs attention, and the backup reports to the viewer. [Status](admins/status.md), [Admins](admins/index.md), [Updates and backups](getting-started/updates-and-backups.md) and [Settings](getting-started/settings.md) say so.
* **Update**: the status page says while a new index is being built. [Status](admins/status.md) says so.
* **Update**: the viewer builds its index in the background, and readers keep the last version until the new one is ready. [Sources](admins/sources.md), [Status](admins/status.md) and [Sources and updates](publishing/sources-and-updates.md) say so.
* **Update**: the backup holds every setting of the admin, also who sees which bundle. [Updates and backups](getting-started/updates-and-backups.md) names them and says how to restore an older archive that lacks them.
* **Update**: a folder can have a description, in the library file and in the settings. [The start configuration](getting-started/configuration.md), [Folders](admins/folders.md) and [The library](publishing/the-library.md) say so.
* **Update**: the tools of the MCP server give the web address of every page as `url`. [The tools](agents/tools.md) and [Working rules](agents/working-rules.md) say so.
* **Update**: an AI can install the viewer from the address `/install.md`, which every viewer delivers. [Installing it in five minutes](getting-started/installing.md) and [Connecting an agent](agents/connecting.md) say how, and [Finding and reading](guests/reading.md) names the list of every feature on the welcome page. [Settings](getting-started/settings.md) and [Extensions](admins/extensions.md) describe `OKF_EXTENSIONS`, and [Settings](getting-started/settings.md) names the file `.env.local` for `npm run viewer`.
* **Update**: the releases. [Installing it in five minutes](getting-started/installing.md) names Windows and the source code of a release, [Running it with Docker](getting-started/docker.md) the image with a version, for ARM too, and the zip file with the Compose files, and [Updates and backups](getting-started/updates-and-backups.md) how a server stays on releases.

## 2026-12-21

* **Update**: with `OKF_MCP_PUBLIC=true` an agent may read through `/mcp` without a key and sees what a guest sees. [Connecting an agent](agents/connecting.md), [Settings](getting-started/settings.md) and [Running the viewer](publishing/running-the-viewer.md) say so.
* **Update**: a new bundle is seen by everyone until an admin hides it. With `OKF_VISIBILITY_STRICT=true` it stays with the admins until an admin releases it. [Who sees what](admins/who-sees-what.md), [Your first ten minutes](getting-started/first-admin.md), [Settings](getting-started/settings.md), [The path in seven steps](publishing/the-path.md), [People and access](publishing/people-and-access.md), [Before you share](publishing/before-you-share.md) and [Running the viewer](publishing/running-the-viewer.md) say so.

## 2026-12-20

* **Update**: [Layout and style](admins/layout.md) describes the new tab **Badges and buttons** of the editor and the colour of lines and frames.
* **Update**: the bundle has a cover image. [Settings](getting-started/settings.md) names `playful` for Playground as a value of `OKF_STYLE`. [The library](publishing/the-library.md) says that the button **Feature on home page** stands on the start page of a bundle. The screenshots are taken anew, with the new cover images and the own picture of the visibility of bundles in the settings.
* **Update**: [Installing it in five minutes](getting-started/installing.md), [Running it with Docker](getting-started/docker.md), [Docker without a terminal](getting-started/docker-manager.md), [Updates and backups](getting-started/updates-and-backups.md) and [Running the viewer](publishing/running-the-viewer.md) name the real repository `https://github.com/arpablo/HenniOKFMono.git` and the image `ghcr.io/arpablo/okf-bundle-viewer` instead of placeholders. [Running it with Docker](getting-started/docker.md) and [Docker without a terminal](getting-started/docker-manager.md) say that the image is public and needs no login.

## 2026-12-19

* **Update**: [Layout and style](admins/layout.md) describes the second shipped variant, Playground.
* **Update**: a new bundle is seen by the admins only until an admin releases it. [Who sees what](admins/who-sees-what.md), [Your first ten minutes](getting-started/first-admin.md), [The path in seven steps](publishing/the-path.md), [People and access](publishing/people-and-access.md) and [Before you share](publishing/before-you-share.md) say so; the reading history is gone from [What readers get](publishing/what-readers-get.md).
* **Update**: [Who sees what](admins/who-sees-what.md) shows the settings page of the visibility of bundles.
* **Create**: the bundle, from the former OKF Viewer Quickstart, OKF Viewer Manual and Publishing Bundles with the OKF Viewer. [Getting started](getting-started/index.md) holds the installation, then the folders [Guests](guests/index.md), [Users](users/index.md), [Agents](agents/index.md), [Admins](admins/index.md) and [Publishing](publishing/index.md) follow.
