# Changes to this bundle

## 2026-12-17
* **Update**: [Maps](guests/maps.md) and [Extensions](admins/extensions.md) say that a map opens from its card on the start page of the bundle.
* **Update**: [Finding and reading](guests/reading.md) and [What it does](overview/what-it-does.md) say that the start page has no search field of its own and that the bundle in focus takes its head.
* **Update**: [Folders](admins/folders.md) and [Finding and reading](guests/reading.md) say that a folder without a cover image shows the photo of a folder.
* **Update**: [Finding and reading](guests/reading.md) describes the new start pages: the dark head with the search, folders and bundles as tiles with a picture, and the start page of a bundle with its cover, numbered chapters and the column with its numbers, search and views.
* **Update**: [Layout](admins/layout.md) names OKF as the one shipped variant. Standard, Elegant, Prism, Carbon and Salvia are removed. [Folders](admins/folders.md) describes the pictures of tiles without an image of their own.

## 2026-12-16
* **Update**: [Layout](admins/layout.md) describes Prism, Carbon and Salvia without the banner of their heads.
* **Update**: [Finding and reading](guests/reading.md) describes the path through the folders above the start page of a bundle and at the head of the breadcrumb, and the summary line of the start page.
* **Update**: [Layout](admins/layout.md) says that **Apply for everyone** removes the own choice of the admin.
* [Finding and reading](guests/reading.md) no longer names bookmarks on the start page of a bundle. The viewer keeps none, a reader uses the bookmarks of the browser.
* [Layout](admins/layout.md) no longer names the layout Tide, which is removed.
* [Finding and reading](guests/reading.md) describes the start page of a bundle with its contents, maps, tools and the search in the bundle. The name of the bundle above the contents leads there. [Tags, types and the graph](guests/exploring.md) finds the findings of a bundle on its start page.
* [Layout](admins/layout.md) describes the three new layouts for mixed libraries.

## 2026-12-15
* [Skills as plugins](llms/plugins.md) describes plugins as approved releases only, with the steps of an approval for an admin. The export without approval is gone.
* [Skills as plugins](llms/plugins.md) names `shasum` beside `sha256sum` for the Codex block.
* [Skills as plugins](llms/plugins.md) names the key `x-okf-mcp` behind the labels optional and required MCP.
* [Skills as plugins](llms/plugins.md) explains offline use and how to cite live and bundled pages separately.
* [Skills as plugins](llms/plugins.md) explains the version change during migration.
* [Skills as plugins](llms/plugins.md) covers the link, file preview and installation from the single-plugin marketplace.
* [Skills as plugins](llms/plugins.md) explains how to share an approved version and find the ZIP for a single plugin.
* **Update**: [Skills as plugins](llms/plugins.md) explains how to keep earlier marketplace folders when updating Codex.
* **Update**: [Searching](guests/searching.md) describes the new hit, with the title first, one line for language, bundle and trust, and "Place and type".

## 2026-12-14
* **Update**: [Reading](guests/reading.md) and [Commenting](users/comments.md) follow the new head of a page, with one row for the type and the tags and one row for the buttons.
* **Update**: [Commenting](users/comments.md) names the button for a comment on the whole concept and the number on Page details.
* **Update**: [Commenting](users/comments.md) says that the fields of the panel Concept are places to comment on.

## 2026-12-13
* **Create**: [Your own layout](users/layout.md) and [Guests](admins/guests.md).
* **Update**: [Roles and rights](overview/roles-and-rights.md), [Commenting](users/comments.md) and [Comments of everyone](admins/comments.md) say that every account sees every comment and that a user answers only their own. [Layout](admins/layout.md) names the own choice of a user.

## 2026-12-12
* **Update**: [Signing in and the account](users/account.md) says that adding a passkey needs a sign-in of the last day.
* **Update**: [Layout](admins/layout.md) names Save and Save as new layout in the editor. [Folders](admins/folders.md) names the title of the library.
* **Update**: [Signing in and the account](users/account.md) names signing up, a forgotten password and the e-mail address. [Accounts and API keys](admins/accounts-and-keys.md) names the approval of an account and the e-mail address. [Settings](installation/settings.md) names the variables of e-mail, signing up and the captcha. [What the viewer does](overview/what-it-does.md) no longer says that nobody can sign up.
* **Update**: [The first admin](admins/first-admin.md), [Accounts and API keys](admins/accounts-and-keys.md) and [Signing in and the account](users/account.md) say that a new password is entered twice.
* **Update**: [Settings](installation/settings.md) names `OKF_TRUSTED_ORIGINS` and the five request limits.

## 2026-12-11
* **Update**: `warning-block.png` shows the safety message in its current form.
* **Update**: [Layout](admins/layout.md) names the tab Safety messages of the editor, with folding and the sign of a notice.
* **Update**: the screenshots show the subtle form of the safety messages and the embeds, and the picture of [Extensions](admins/extensions.md) shows all five cards.
* **Update**: [Layout](admins/layout.md) names the form of the safety messages, which the editor of a variant sets.
* **Create**: [Embedded texts](guests/embeds.md) for readers, with the frame, the box of an embedded hazard and the switch between Resolved and Source. [Extensions](admins/extensions.md) names the extension Embeds, and [The tools](llms/tools.md) names `embeds` and `resolved` of `read_page`.
* **Create**: [Hazards](guests/hazards.md) and [Maps](guests/maps.md) for readers. The section on maps moved out of [Concepts with an id](guests/concepts.md), which gains a picture of the panel Concept.
* **Update**: [What the viewer does](overview/what-it-does.md) lists maps, hazards, concepts with an id, plugins and the extensions. [Working rules](llms/working-rules.md) tells an agent to name the hazards of a page. [Extensions](admins/extensions.md) and [Skills as plugins](llms/plugins.md) gain a picture. Every picture is taken anew.
* **Update**: [Extensions](admins/extensions.md) names the extension Hazards, and [The tools](llms/tools.md) names `bundle_hazards` and the field `hazards` of `read_page`.
* **Create**: [Extensions](admins/extensions.md) says how the admin switches maps, skills as plugins and the OKF Structured Concept Profile on and off, and what changes while one is off.
* **Update**: [Skills as plugins](llms/plugins.md), [Concepts with an id](guests/concepts.md) and [The tools](llms/tools.md) follow the types `OKF-Skill`, `OKF-Plugin` and `OKF-Map`. The type of a page marks a skill, a plugin and a map, and no longer the key `role` of the OKF Structured Concept Profile.

## 2026-12-10
* **Create**: [Skills as plugins](llms/plugins.md) says how the viewer turns the skills of a bundle into plugins for Claude Code and Codex, where it offers them and how an agent loads one.
* **Update**: [Concepts with an id](guests/concepts.md) says that the espresso machines of the folder SCP Samples are there in English and in German.
* **Update**: [Tags, types and the graph](guests/exploring.md) describes the page of findings of a bundle. [Status and reading anew](admins/status.md) and [What it does](overview/what-it-does.md) follow, and [The tools](llms/tools.md) names `list_findings`.
* **Update**: [Concepts with an id](guests/concepts.md) names the folder SCP Samples, which holds the espresso machines with the profile.
* **Create**: [Concepts with an id](guests/concepts.md) explains what the viewer shows for a bundle that follows the OKF Structured Concept Profile: the panel Concept, copies, translations, comments and the maps.
* **Update**: [The tools](llms/tools.md) names `find_concept`, `bundle_maps` and the field `concept` of `read_page`.

## 2026-12-09
* **Update**: [Reading](guests/reading.md) and [Tags, types and the graph](guests/exploring.md): the **i** in the header leads to the welcome page, an introduction that a browser also sees on its first visit to the start page; "About this viewer" stands at the foot of every page.
* **Update**: the application is named OKF Viewer, the bundle OKF Viewer Manual. [Quick install](installation/quick-install.md) starts with `npm run viewer`, with one path to a bundle, a folder of bundles, a zip file or a library file; the new page [The start configuration](installation/start-configuration.md) describes the library file with its sources and folders, flat or as an outline, with examples; [Settings](installation/settings.md) names the files of the data directory, and [Folders](admins/folders.md) points to the start configuration.

## 2026-12-08
* **Update**: [Reading](guests/reading.md) explains the start page with its search field and the folders and bundles as cards.
* **Update**: [Comments](users/comments.md) explains the speech bubble beside a place with open comments and its thread in the panel of the page.
* **Update**: [Reading](guests/reading.md) explains the panel of a page, "About the page", with Details and Graph, pinned on a wide screen; [Tags, types and the graph](guests/exploring.md) finds the local graph there.
* **Update**: screenshots of the viewer on the pages, from the folder `images/`; [Searching](guests/searching.md) explains "Search in", the choice of folders and bundles.
* **Update**: the boxes are alerts in the form of GitHub (`> [!TIP]`), each in its own colour: Tip, Important, Warning and Note.
* **Create**: the first edition, with the folders [Overview](overview/index.md), [Installation](installation/index.md), [Guests](guests/index.md), [Users](users/index.md), [Admins](admins/index.md) and [LLMs](llms/index.md).
