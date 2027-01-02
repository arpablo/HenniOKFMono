# Update Log

## 2027-01-02
* **Update**: a link to an image opens it over the page, with a button to close it. [A page and its details](reading/page.md) says so.
* **Update**: an admin can let pages show images from other servers, which the desktop app does from the start. [Extensions](running/extensions.md#when-to-switch-on-the-images-from-the-internet) says what that means for readers. [Preparing a bundle](writing/preparing-a-bundle.md#images-files-and-links), [The desktop app](installing/desktop-app.md) and [Settings](reference/settings.md) name it.
* **Update**: [the desktop app](installing/desktop-app.md#going-back-and-forward) goes back and forward through the pages visited, as a browser does.

## 2027-01-01
* **Update**: [the desktop app](installing/desktop-app.md#rules-for-the-bundle) loads a second bundle whose rules count for every bundle that is opened, and opens the page for [the layout of PDFs](running/pdf-layout.md). [Rules for all bundles](running/rules.md) links there.
* **Update**: how to write a rule stands in the map **Write a Rule** of the bundle **OKF Viewer Developer Handbook** now, with many examples. [Findings](writing/findings.md#rules-of-your-own), [Adding maps, hazards and embeds](writing/adding-extensions.md#a-rule) and [Rules for all bundles](running/rules.md) point there.
* **Create**: [Rules for all bundles](running/rules.md) describes how an admin lets the rules of one bundle count for the whole library, and where every rule stands. [Findings](writing/findings.md#checking-without-the-viewer) says how `check-bundle` takes them with `--rules`. [The settings at a glance](running/settings-overview.md), [Extensions](running/extensions.md), [The data directory](reference/data-directory.md) and [Tools](agents/tools.md) name them.
* **Update**: a bundle can state rules of its own in pages of the type `OKF-Rule`, and the viewer lists what is missing among the findings. [Findings](writing/findings.md#rules-of-your-own), [Adding maps, hazards and embeds](writing/adding-extensions.md#a-rule), [Extensions](running/extensions.md), [Settings](reference/settings.md) and [Tools](agents/tools.md) say so.
* **Update**: a page says above its text when a page it is based on changed after its check. [Trust and lifecycle](reading/trust-and-lifecycle.md#when-a-source-has-changed) says when.
* **Update**: a slider on the start page and on the page of a folder makes the tiles smaller. [The start page, folders and bundles](reading/start-page.md) says so.

## 2026-12-31
* **Create**: [The layout of PDFs](running/pdf-layout.md) describes how an admin chooses the paper, margins, type and parts every PDF starts with. [Maps](reading/maps.md#a-map-as-a-pdf) explains the settings beside the pages. [The settings at a glance](running/settings-overview.md), [Extensions](running/extensions.md) and [The data directory](reference/data-directory.md) take it in.
* **Update**: the page of the findings of a bundle shows how many concepts are described, reviewed and sourced, and which are not. [Findings](writing/findings.md#how-complete-a-bundle-is) says how they count.
* **Update**: an admin can have each bundle checked against the version of OKF it declares, and can switch on notes about what OKF 0.1 and 0.2 would find. [Findings](writing/findings.md#earlier-versions-of-okf), [Extensions](running/extensions.md) and [Settings](reference/settings.md) say so.
* **Update**: the reader opens an index page like a map, with every index below it, also as an e-book and as a PDF. [Maps](reading/maps.md#the-contents-as-one-text) and [Extensions](running/extensions.md) say so.

## 2026-12-30
* **Update**: [the desktop app](installing/desktop-app.md) saves a map as a PDF file directly, as [Maps](reading/maps.md#a-map-as-a-pdf) says.
* **Update**: one line installs [the desktop app](installing/desktop-app.md) on Linux too.
* **Update**: [The desktop app](installing/desktop-app.md) connects an agent with a prompt to copy, closes a bundle, shows a start picture for each layout, and has no ratings and no shared vocabulary.
* **Update**: the reader lays a map out in pages, to print or to save as a PDF, which an admin can switch off. [Maps](reading/maps.md#a-map-as-a-pdf), [Extensions](running/extensions.md) and [Settings](reference/settings.md) say so.
* **Update**: the user management is a short list, two lines per account, whose details open on a click, and the form for a new account opens with a button. **Show password** shows what is typed, also for the own password, and **Delete** asks first. [Accounts](running/accounts.md), [Your account](taking-part/account.md) and [Access for agents](running/agent-access.md) say so.
* **Update**: the viewer ships a sixth layout, Terracotta, with photos of books and folders in slate blue and orange. [Choosing a layout](running/layout.md), [Preparing a bundle](writing/preparing-a-bundle.md) and [Settings](reference/settings.md) name it.
* **Update**: with **Previous** and **Next** the page now rolls away like a sheet of paper. [A page and its details](reading/page.md) says so.
* **Update**: the layout Rhino is called Hippo now, because its animal is a hippo. The old identifier `rhino` still works in `OKF_STYLE`, for a folder, in a bundle and in every stored choice. [Choosing a layout](running/layout.md) and [Settings](reference/settings.md) say so.
* **Update**: the table in [Bring in a CSV file](converters/csv-table.md) has a column of its own for the last change, so that a review older than the change of its row does not count.
* **Update**: [The file obsidian-okf.json](converters/obsidian-configuration.md#the-last-change) no longer names the date of creation as the last change, says why, and describes the message about a review older than the file.

## 2026-12-29
* **Create**: [The desktop app](installing/desktop-app.md) describes the OKF Viewer as an app for macOS, Windows and Linux, for one person and one bundle, its installation with one line, opening and closing a bundle, and agents over stdio. The [Admin Handbook](admin-handbook.md) takes it in.
* **Update**: the settings have a tile for the vocabulary, and the lists of all types and all tags and the page of a definition show the other names. [One vocabulary for all bundles](running/vocabulary.md), [The settings at a glance](running/settings-overview.md) and [Tags, types and the graph](reading/exploring.md) say so.
* **Create**: [One vocabulary for all bundles](running/vocabulary.md) describes how an admin chooses the bundle that says what types and tags mean. [Tags, types and the graph](reading/exploring.md), [Searching](reading/searching.md), [Adding maps, hazards and embeds](writing/adding-extensions.md), [Extensions](running/extensions.md), [The tools](agents/tools.md), [Settings](reference/settings.md) and [The data directory](reference/data-directory.md) take it in.
* **Update**: the bundle and the type of a page are links in the list of a tag or a type, as [Tags, types and the graph](reading/exploring.md) says.
* **Update**: [Maps](reading/maps.md#a-map-as-an-e-book) shows the button for the e-book. [What the OKF Viewer is](basics/what-it-is.md), [Adding maps, hazards and embeds](writing/adding-extensions.md), [Who sees what](running/who-sees-what.md) and the [Glossary](reference/glossary.md) name the e-book, and [Extensions](running/extensions.md) has a new screenshot with all switches.
* **Update**: the reader offers a map as an e-book to download, which an admin can switch off. [Maps](reading/maps.md#a-map-as-an-e-book), [Extensions](running/extensions.md) and [Settings](reference/settings.md) say so.
* **Update**: the previous and the next page turn like the leaf of a book, and a concept unfolds in the reader of a map. [A page and its details](reading/page.md) and [Maps](reading/maps.md) say so. An admin can switch both off, as [Extensions](running/extensions.md) and [Settings](reference/settings.md) say.

## 2026-12-28
* **Create**: the chapter on [converters](converters/index.md) came over from the bundle Connect Your Knowledge Sources, which is gone. [Connect a converter](converters/connect-a-converter.md), [Bring in an Obsidian vault](converters/obsidian-vault.md), [The file obsidian-okf.json](converters/obsidian-configuration.md), [Bring in a CSV file](converters/csv-table.md), [Converters in Docker](converters/converters-in-docker.md) and [Keep a converter running](converters/keep-a-converter-running.md) are part of the [Admin Handbook](admin-handbook.md) now.
* **Update**: [Web services, directories and zip files](running/other-sources.md) says which way fits which format, and [A layout of your own](running/own-layout.md) names the OKF Viewer Developer Handbook.
* **Update**: the head of a page and of the reader of a map stays while the text scrolls and folds to a line with the title. [A page and its details](reading/page.md) and [Maps](reading/maps.md) say so.
* **Update**: a folder can have a layout for its page and its bundles, and a bundle can name one with the key `x-okf-viewer-layout`, which an admin can switch off. [Folders](running/folders.md), [Preparing a bundle](writing/preparing-a-bundle.md), [Extensions](running/extensions.md), [Choosing a layout](running/layout.md), [Your own layout](taking-part/layout.md), [The start configuration](installing/start-configuration.md) and [Settings](reference/settings.md) say so.
* **Update**: the viewer ships a fifth layout, Cookbook, which sets a recipe like a printed book. [Choosing a layout](running/layout.md) and [Settings](reference/settings.md) describe it.
* **Update**: a hazard shows once, at its place when the text takes it in and above the text otherwise. [Hazards](reading/hazards.md) and [Adding maps, hazards and embeds](writing/adding-extensions.md) say where the box stands in each case.
* **Update**: the graph of a page and the graph of its bundle open in place of the text, beside the contents, from two links in Page details. [Tags, types and the graph](reading/exploring.md) and [A page and its details](reading/page.md) say so.
* **Update**: a hazard of an embedded page stands before the embedded text. [Hazards](reading/hazards.md) and [Embeds](reading/embeds.md) say so, and [The tools](agents/tools.md) names `hazards` under `embeds`.
* **Update**: the documentation is rebuilt as three manuals over the same pages, [Up and Running](up-and-running.md), the [User Manual](user-manual.md) and the [Admin Handbook](admin-handbook.md). The pages stand in folders by topic, so most of them have a new address, and older entries below link to the page that holds the topic now.
* **Create**: [Your first bundle](writing/your-first-bundle.md), [Roles and rights](basics/roles-and-rights.md), [Findings](writing/findings.md), [Choosing how to run it](installing/choosing.md), [The settings at a glance](running/settings-overview.md), [Sign-up and e-mail](running/sign-up.md), [Access for agents](running/agent-access.md) and [The data directory](reference/data-directory.md).
* **Update**: [On a server with Docker](installing/server.md), [Approving plugins](running/approving-plugins.md) and [Backup and restore](running/backup.md) take in what stood only in `INSTALL.md`.
* **Update**: the comparison with Obsidian moved to the bundle Introducing the OKF Viewer. [Writing in Obsidian](writing/obsidian.md) keeps how to work with both. The list of every feature is gone, because the welcome page of the viewer has it.
* **Update**: a small image in a sentence or in a cell of a table stands in its line, and an admin sets up to which height. [Extensions](running/extensions.md#the-height-of-icons), [Preparing a bundle](writing/preparing-a-bundle.md) and [A page and its details](reading/page.md) say so.
* **Update**: [Finding and reading](reading/start-page.md), [concepts](reading/concepts.md), [exploring](reading/exploring.md) and [comments](taking-part/comments.md) explain the three views in Page details.
* **Update**: the reader for maps has a switch in Viewer Configuration. [Extensions](running/extensions.md), [Maps](reading/maps.md) and [Settings](reference/settings.md) say so.

## 2026-12-27
* **Update**: the panel Page details shows the same on the previous and the next page, with the parts unfolded and the place scrolled to. [Finding and reading](reading/start-page.md) says so.
* **Update**: a photo inside an SVG file shows also when the file is opened on its own, and an admin can switch that off. [Extensions](running/extensions.md) says when that makes sense, and [Settings](reference/settings.md) names the switch.
* **Update**: ratings and related pages have a switch in Viewer Configuration, beside the five extensions. [Extensions](running/extensions.md), [Ratings and favorites](taking-part/ratings-and-favorites.md), [Finding and reading](reading/start-page.md), [The tools](agents/tools.md), [The semantic search](running/semantic-search.md) and [Settings](reference/settings.md) say so.
* **Update**: the reader of a map no longer opens index pages. [Maps](reading/maps.md) says so.
* **Update**: the settings pages Guests and Extensions are one page, Viewer Configuration, in the area Viewer. It has toggles, sections that fold, and explanations behind a question mark. [Extensions](running/extensions.md), [Who sees what](running/who-sees-what.md), [People and access](running/sign-up.md), [Beyond plain OKF](writing/adding-extensions.md) and [Skills as plugins](agents/installing-plugins.md) say so.
* **Update**: a hazard that a text takes in stands once, at its place in the text, also when its link leads to no page of the bundle. [Hazards](reading/hazards.md) says so.
* **Update**: the reader of a map shows each safety message once and a link without a target as plain text. [Maps](reading/maps.md) says so.
* **Update**: the reader shows a map as one text whose concepts open and close in place. [Maps](reading/maps.md) says how.
* **Update**: a map can stand in focus on the start page in place of a bundle. [The library](running/focus.md) and [Maps](reading/maps.md) say so.
* **Update**: Rhino shows its own standard pictures for folders and bundles. [Layout and style](running/layout.md) says so.
* **Update**: the page Sources lists every source in two lines, shows its details on a click, and opens the form for a new source with a button. [Sources](running/git-sources.md) says so.
* **Update**: the viewer ships a fourth layout, Cortex. [Layout and style](running/layout.md) and [Settings](reference/settings.md) describe it.

## 2026-12-26
* **Update**: the image and the source code bring a selection of the example bundles, and the library from GitHub fetches all of them. [Running it with Docker](installing/server.md) and [Configuration](installing/start-configuration.md) say so.
* **Update**: the Compose files can run the converters for Obsidian and CSV files beside the viewer. [Running it with Docker](installing/server.md) and [Settings](reference/settings.md) say so.
* **Update**: a map leads through the links of all its lists, no longer of the first only, and shows the headings over them as groups. A link in a text stays in the map when the map holds its target. [Maps](reading/maps.md) says so.

## 2026-12-25
* **Update**: the contents keep their place from page to page and show the current page. [Finding and reading](reading/start-page.md) says so.
* **Update**: a converter turns a vault of Obsidian into a bundle, as a web service or into a Git repository. [Compared with Obsidian](writing/obsidian.md) says how.
* **Update**: `npm run check-source` checks a web service before an admin adds it. [Sources](running/git-sources.md) says how.
* **Update**: a web service can be a source. It lists its bundles with a version for each, and its new bundles are seen by the admins only until an admin releases them. [Sources](running/git-sources.md), [Who sees what](running/who-sees-what.md), [Configuration](installing/start-configuration.md), [Settings](reference/settings.md) and [Sources and updates](running/when-a-change-shows.md) say so.
* **Update**: a bundle without a cover shows two letters of its title over a standard picture of the layout. [Folders](running/folders.md) and [Finding and reading](reading/start-page.md) say so.
* **Update**: [Layout and style](running/layout.md) names the bundle that shows how to make a layout.

## 2026-12-24

* **Update**: [Layout and style](running/layout.md) says where developers read how to make a layout with pictures of its own.
* **Update**: both Compose files show every option of the viewer, the optional ones commented out. [Settings](reference/settings.md) and [Running it with Docker](installing/server.md) say so.
* **Update**: the status page shows whether the semantic search (RAG) is on, with its library, its model and the pages that have vectors. [Status](running/status.md) and [The semantic search](running/semantic-search.md) say so.
* **Update**: the Compose file for your own computer passes on every setting of `.env` and fetches a newer image at each start with `up -d`. [Running it with Docker](installing/server.md) and [Settings](reference/settings.md) say so.
* **Update**: the status page names the release that runs, with a link to its page on GitHub. [Status](running/status.md) says so.
* **Update**: the semantic search runs with one of three models, chosen with `OKF_EMBEDDING_MODEL`. [The semantic search](running/semantic-search.md) compares them, and [Settings](reference/settings.md) and [Agents and plugins](running/agent-access.md) name them.

## 2026-12-23

* **Update**: the status page shows how often the start page and the welcome page were opened each day, as numbers without names. [Status](running/status.md) and [Updates and backups](running/backup.md) say so.
* **Update**: the pages for signing in, signing up and a password show a picture of the chosen layout from edge to edge. [Layout and style](running/layout.md) says so, and [Your first ten minutes](installing/first-admin.md) shows it.
* **Update**: an AI that installs the viewer asks in plain words about devices, e-mail, private Git servers and new bundles too, and explains each line of the settings file. [Installing it in five minutes](installing/own-computer.md) says so, and [Settings](reference/settings.md) says what `OKF_TRUSTED_ORIGINS` does for another device with `npm run viewer`.
* **Update**: the plugin releases have a tile of their own in the settings, and the page leads to each plugin and its skills. [Skills as plugins](agents/installing-plugins.md) and [Agents and plugins](running/agent-access.md) say so.
* **Update**: [Layout and style](running/layout.md) describes the third shipped variant, Rhino, and [Settings](reference/settings.md) names `rhino` as a value of `OKF_STYLE`.
* **Update**: before an approval the viewer names each skill without a description, or with one that is too long. [Skills as plugins](agents/installing-plugins.md) says so.

## 2026-12-22

* **Update**: an agent can write a comment on one section of a page, with `section` of `comment_on_page`. [The tools](agents/tools.md) and [Working rules](agents/working-rules.md) say so.
* **Update**: an agent connects itself with the instructions at the new address `/connect.md`, which adds the MCP server and loads the skills. The welcome page shows the sentence for it. [Connecting an agent](agents/connecting.md) and [Finding and reading](reading/start-page.md) say so.
* **Update**: `read_page` names the related pages of a page to an agent, as readers see them below its text. [The tools](agents/tools.md), [Working rules](agents/working-rules.md) and [The semantic search](running/semantic-search.md) say so.
* **Update**: a plugin with content of a hidden bundle stays missing after that bundle left the library. [Skills as plugins](agents/installing-plugins.md) says so.
* **Update**: a plugin that takes a skill or a reference from a hidden bundle is missing for readers who may not see that bundle. [Who sees what](running/who-sees-what.md) and [Skills as plugins](agents/installing-plugins.md) say so.
* **Update**: an agent gets the skills of the approved plugins over MCP without installing one, and the new tool `read_skill` names every way to them. [Skills as plugins](agents/installing-plugins.md), [The tools](agents/tools.md), [Extensions](running/extensions.md) and [Agents and plugins](running/agent-access.md) say so.
* **Update**: an agent can look at the images of a page with the new tool `read_image`. [The tools](agents/tools.md), [Working rules](agents/working-rules.md) and [Agents and plugins](running/agent-access.md) say so.
* **Update**: after a change the viewer reads again only the bundles that changed. [Sources](running/git-sources.md), [Status](running/status.md) and [Sources and updates](running/when-a-change-shows.md) say so.
* **Update**: `npm run check-bundle` lists the findings of a bundle without starting the viewer. [Preparing a bundle](writing/preparing-a-bundle.md) says how.
* **Update**: `read_page` gives each section of a page its own web address. [The tools](agents/tools.md) and [Working rules](agents/working-rules.md) say so.
* **Update**: with the semantic search switched on, a page names related pages below its text. [Finding and reading](reading/start-page.md), [The semantic search](running/semantic-search.md) and What readers get say so.
* **Update**: a restart keeps the search index when nothing changed. [Sources](running/git-sources.md), [Status](running/status.md), [Sources and updates](running/when-a-change-shows.md) and [Settings](reference/settings.md) say so.
* **Update**: the search page corrects a mistyped word and, with the semantic search switched on, adds pages close in meaning. [Searching](reading/searching.md) and [The semantic search](running/semantic-search.md) describe both. [Settings](reference/settings.md), [Running the viewer](installing/choosing.md), [Agents and plugins](running/agent-access.md) and the [Glossary](reference/glossary.md) say that the semantic search serves readers too.
* **Update**: the settings stand in five areas under a box with what needs attention, and the backup reports to the viewer. [Status](running/status.md), [Admins](admin-handbook.md), [Updates and backups](running/backup.md) and [Settings](reference/settings.md) say so.
* **Update**: the status page says while a new index is being built. [Status](running/status.md) says so.
* **Update**: the viewer builds its index in the background, and readers keep the last version until the new one is ready. [Sources](running/git-sources.md), [Status](running/status.md) and [Sources and updates](running/when-a-change-shows.md) say so.
* **Update**: the backup holds every setting of the admin, also who sees which bundle. [Updates and backups](running/backup.md) names them and says how to restore an older archive that lacks them.
* **Update**: a folder can have a description, in the library file and in the settings. [The start configuration](installing/start-configuration.md), [Folders](running/folders.md) and [The library](running/focus.md) say so.
* **Update**: the tools of the MCP server give the web address of every page as `url`. [The tools](agents/tools.md) and [Working rules](agents/working-rules.md) say so.
* **Update**: an AI can install the viewer from the address `/install.md`, which every viewer delivers. [Installing it in five minutes](installing/own-computer.md) and [Connecting an agent](agents/connecting.md) say how, and [Finding and reading](reading/start-page.md) names the list of every feature on the welcome page. [Settings](reference/settings.md) and [Extensions](running/extensions.md) describe `OKF_EXTENSIONS`, and [Settings](reference/settings.md) names the file `.env.local` for `npm run viewer`.
* **Update**: the releases. [Installing it in five minutes](installing/own-computer.md) names Windows and the source code of a release, [Running it with Docker](installing/server.md) the image with a version, for ARM too, and the zip file with the Compose files, and [Updates and backups](running/backup.md) how a server stays on releases.

## 2026-12-21

* **Update**: with `OKF_MCP_PUBLIC=true` an agent may read through `/mcp` without a key and sees what a guest sees. [Connecting an agent](agents/connecting.md), [Settings](reference/settings.md) and [Running the viewer](installing/choosing.md) say so.
* **Update**: a new bundle is seen by everyone until an admin hides it. With `OKF_VISIBILITY_STRICT=true` it stays with the admins until an admin releases it. [Who sees what](running/who-sees-what.md), [Your first ten minutes](installing/first-admin.md), [Settings](reference/settings.md), [The path in seven steps](installing/choosing.md), [People and access](running/sign-up.md), [Before you share](installing/before-you-share.md) and [Running the viewer](installing/choosing.md) say so.

## 2026-12-20

* **Update**: [Layout and style](running/layout.md) describes the new tab **Badges and buttons** of the editor and the colour of lines and frames.
* **Update**: the bundle has a cover image. [Settings](reference/settings.md) names `playful` for Playground as a value of `OKF_STYLE`. [The library](running/focus.md) says that the button **Feature on home page** stands on the start page of a bundle. The screenshots are taken anew, with the new cover images and the own picture of the visibility of bundles in the settings.
* **Update**: [Installing it in five minutes](installing/own-computer.md), [Running it with Docker](installing/server.md), [Docker without a terminal](installing/docker-manager.md), [Updates and backups](running/backup.md) and [Running the viewer](installing/choosing.md) name the real repository `https://github.com/arpablo/HenniOKFMono.git` and the image `ghcr.io/arpablo/okf-bundle-viewer` instead of placeholders. [Running it with Docker](installing/server.md) and [Docker without a terminal](installing/docker-manager.md) say that the image is public and needs no login.

## 2026-12-19

* **Update**: [Layout and style](running/layout.md) describes the second shipped variant, Playground.
* **Update**: a new bundle is seen by the admins only until an admin releases it. [Who sees what](running/who-sees-what.md), [Your first ten minutes](installing/first-admin.md), [The path in seven steps](installing/choosing.md), [People and access](running/sign-up.md) and [Before you share](installing/before-you-share.md) say so; the reading history is gone from What readers get.
* **Update**: [Who sees what](running/who-sees-what.md) shows the settings page of the visibility of bundles.
* **Create**: the bundle, from the former OKF Viewer Quickstart, OKF Viewer Manual and Publishing Bundles with the OKF Viewer. [Getting started](index.md) holds the installation, then the folders [Guests](user-manual.md), [Users](user-manual.md), [Agents](user-manual.md), [Admins](admin-handbook.md) and [Publishing](index.md) follow.
