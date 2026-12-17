# Update Log

## 2026-12-17
* **Update**: [Extensions](extensions.md) and [Maps](details/maps.md) say that a map opens from its card on the start page of the bundle.
* **Update**: the [article](article.md) and [Reading](details/reading.md) say that the start page has no search field of its own.
* **Update**: the [article](article.md), [Style variants](details/styles.md) and the [glossary](glossary.md) name OKF as the one shipped variant. [Sources and folders](details/sources-and-folders.md) describes the pictures of the tiles.

## 2026-12-15
* **Update**: [Searching](details/search.md) says that the chips of the filters stand beside the button Filter.

## 2026-12-14
* **Update**: [Reading](details/reading.md) and [Tags and graph](details/tags-and-graph.md) follow the new head of a page, with the type before the tags and one row of buttons.

## 2026-12-12
* **Update**: [I Found an Open Format for Knowledge. So I Built a Viewer for People and AI.](medium-trust.md) (was "Your AI Assistant Has Read Both Versions. Which One Should It Trust?") follows a change in Acme’s definition of gross margin from an OKF bundle to the browser and the MCP server.
* **Update**: [I Let AI Write the Code. My Job Became Making Decisions.](medium-decisions.md) (was "How I Build Apps with AI, One Version at a Time") includes four prompts, a project template and the growth of the test suite.
* **Update**: [How I Build Apps with AI, One Version at a Time](medium-decisions.md) (was "How I Build Apps with AI. I Write the Spec First.") shows how colleagues shape each revision of the spec and how automated tests grow with the app.
* **Update**: [How I Build Apps with AI. I Write the Spec First.](medium-decisions.md) (was "I Let AI Write the Code. I Made 47 Decisions.") follows one app through writing a spec, building, trying it and revising the spec for each extension.
* **Update**: [Your AI Assistant Has Read Both Versions. Which One Should It Trust?](medium-trust.md) explains how OKF records reviews, how the viewer displays them and how its MCP server gives agents access.
* **Update**: [Your AI Assistant Has Read Both Versions. Which One Should It Trust?](medium-trust.md) links to the feature guides and suggests a reading exercise with the espresso machine manual.
* **Update**: [Your AI Assistant Has Read Both Versions. Which One Should It Trust?](medium-trust.md) introduces OKF and the web app through the review history of a returns policy.
* **Create**: [Your AI Assistant Has Read Both Versions. Which One Should It Trust?](medium-trust.md) as a draft for Medium.
* **Create**: [I Let AI Write the Code. I Made 47 Decisions.](medium-decisions.md) as a draft for Medium.
* **Create**: [Why Are We Still Copying and Pasting Knowledge?](medium-reuse.md) as a draft for Medium.
* **Create**: [We Changed One Word in the Manual. Do We Need a New Revision?](medium-lifecycle.md) as a draft for Medium.

## 2026-12-11
* **Update**: the screenshots of the page Descaling in the first part and its detail pages (`reading-page.png`, `page-panel.png`, `phone-page.png`, `search-field.png` and the comment pictures) show its safety message as a box, as the viewer shows it now, in place of a code block.
* **Update**: [Five switches and a plain core](extensions.md) is restructured. It explains first what an extension is and how the admin switches it, then each extension with the problem it solves and a link to its detail page. Every screenshot is taken anew with the current safety messages, `ext-types.png` and `ext-hazards-off-page.png` are gone, and `ext-style-hazards.png` is new. [Extensions](details/extensions.md) (was Extensions and hazards) is the overview, and the new detail pages [Maps](details/maps.md), [Skills and plugins](details/skills-and-plugins.md), [Hazards](details/hazards.md), [Embeds](details/embeds.md) and [The concept profile](details/concept-profile.md) describe one extension each.
* **Update**: the second part is titled [Five switches and a plain core](extensions.md) (was "Four switches and a plain core") and gains the section on embeds with two screenshots (`ext-embed-resolved.png`, `ext-embed-source.png`). Its screenshots of the hazards show the subtle form of the safety messages. The [first](article.md) and [third part](structured-concept-profile.md), the [index](index.md) and [Extensions and hazards](details/extensions.md) name five extensions, and the [glossary](glossary.md) gains Embed.
* **Update**: the three articles describe the viewer as it is and no longer refer to earlier states that were never published. [Four switches and a plain core](extensions.md) opens with what each feature needs, explains skills and plugins and the advantage of writing them as a bundle, and drops two screenshots (`ext-settings.png`, `ext-switch-hazards-off.png`). [Same page, new place, same name](structured-concept-profile.md) describes what the viewer shows of the profile in the present tense.
* **Create**: [Four switches and a plain core](extensions.md), the second part of the series. It explains the core for plain OKF, the four extensions with their switches, maps, skills and plugins, hazards and the profile as a package, with a photo (`photo-switches.jpg`) and 17 screenshots (`ext-*.png`). The new detail page [Extensions and hazards](details/extensions.md) sums up how you use them. The [glossary](glossary.md) gains Extension, Hazard and Skill.
* **Update**: the articles form a series. [Who checked this page?](article.md) is the first part and points to the second and third, [Same page, new place, same name](structured-concept-profile.md) is the third. The `index.md` says so.
* **Update**: [Same page, new place, same name](structured-concept-profile.md) follows draft 0.2 of the profile. A map is a concept of the type `OKF-Map` and no part of the profile, and the key `role` is gone. The [glossary](glossary.md) says the same under Map.

## 2026-12-09
* **Update**: [Same page, new place, same name](structured-concept-profile.md) follows the writing rules of `context/writing-rules.md` and says what of the profile the viewer shows already (the concept in the panel, the address of a concept id) and what is still to come.
* **Update**: [Same page, new place, same name](structured-concept-profile.md) (was "Same page, new place: a small profile that gives knowledge a lasting name") is written without colons in its text.
* **Create**: [Same page, new place, same name](structured-concept-profile.md), a second article on why the OKF Structured Concept Profile exists, what it adds, what it is meant to do in the OKF Viewer and for AI agents, and why it stays simple, with a photo (`photo-two-machines.jpg`). The [glossary](glossary.md) gains Concept id, Map, OKF Structured Concept Profile, Relation and Revision. The first article links the second where it names the open question of identity and place.
* **Update**: the [article](article.md) explains trust and provenance at length, with two new screenshots (`trust-reviewed.png`, `trust-provenance.png`) and the deprecated page; "Installing it" shows the start from the source code with `npm run viewer`, and the new section "Configuring it" points to the start configuration. [Installing it](details/installation.md) (was Installing with Docker) gains the start with npm; the new detail page [Configuring it](details/configuration.md) describes the start configuration, the variables of the environment and the settings in the browser.
* **Update**: the [article](article.md) is titled "Who checked this page? Knowledge that people and AI agents can trust"; its screenshots and those of the detail pages show the viewer as it is now, with the menu Explore, the tools of a bundle as icon buttons and the boxes of the graph.
* **Update**: the application is named OKF Viewer; the article and its pages say so, the bundle is named Introducing the OKF Viewer.
* **Update**: [Tags, types and the graph](details/tags-and-graph.md): the graph has a box each for the index files and the log, and a box takes effect at once.

## 2026-12-08
* **Create**: [Knowledge as plain files, read by people and agents alike](article.md), an article that introduces HenniOKF: the motivation, ten features, each with a link to its detail page, what was learned and what is open. With a cover photo, two photos at the head of a section and six screenshots.
* **Create**: [Glossary](glossary.md), the terms of the article and its detail pages.
* **Create**: [Details](details/index.md), ten pages: [Reading a page](details/reading.md), [Searching](details/search.md), [Tags, types and the graph](details/tags-and-graph.md), [Trust and provenance](details/trust.md), [Sources and folders](details/sources-and-folders.md), [Accounts and roles](details/accounts.md), [Comments, ratings and favorites](details/comments.md), [Style variants](details/styles.md), [MCP for agents](details/mcp.md) and [Installing with Docker](details/installation.md).
