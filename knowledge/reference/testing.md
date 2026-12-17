---
type: Reference
title: Tests
description: Every test file of the repository with what it covers, the fixtures and shared helpers, and how to run all tests or a part of them.
tags: [tests, vitest, fixtures]
generated: { by: claude-code/2.1.345, at: "2026-12-17T16:00:00Z" }
---

# Running tests

```bash
npm run test                              # every test
npx vitest run packages/okf               # one package
npx vitest run packages/okf/test/okf-resolve.test.ts   # one file
npx vitest run -t "rule 12"               # by name
npm run test:e2e                          # the browser tests of the application
```

Vitest runs in Node. A test that names a rule ("rule 49: a leading /
resolves from the bundle root") refers to
[OKF v0.3 consumer rules](consumer-rules.md).

# The test files

| File | Covers |
| --- | --- |
| `packages/okf/test/okf-syntax.test.ts` | front matter, timestamps, actors (rules 11 to 16, 29, 30, 62, 63) |
| `packages/okf/test/okf-resolve.test.ts` | the resolver (rules 9, 48 to 54, 57 to 59) |
| `packages/okf/test/okf-metadata.test.ts` | the metadata model |
| `packages/okf/test/okf-bundle.test.ts` | reading a bundle, kinds, titles, addresses, edges, the outline |
| `packages/okf-scp/test/scp.test.ts` | the Structured Concept Profile: URNs and languages, the declaration, the keys of a concept, the retired key `role`, duplicate ids, relations |
| `packages/okf/test/okf-maps.test.ts` | the extension types by their name, and maps: the first list of the body as nested entries, a map without the profile, a map without list, an entry without link, a cycle of maps |
| `packages/okf/test/okf-examples.test.ts` | the fixtures; the upstream example bundles when `OKF_TEST_BUNDLES` names their directory |
| `packages/okf/test/findings.test.ts` | codes, severities, conformance |
| `packages/okf-index/test/graph.test.ts` | colour slots, the request of a graph, the graph of a bundle with its options, the local graph in one and two steps, unknown bundle and page, no index |
| `packages/okf-scp/test/hazard-relation.test.ts` | the relation `has-hazard` with its inverse, and a target that is no hazard |
| `packages/okf/test/okf-embeds.test.ts` | embeds: a link with the title `embed` alone in its paragraph, inline and by reference, in a list item and with a fragment, the findings for what cannot be embedded, a circle and a chain that is too deep, the extension off, the text of an embed and the body with its embeds set in |
| `packages/okf-scp/test/embed-language.test.ts` | an embed that leads to a copy in another language than its page, reported only while both extensions are on |
| `packages/okf/test/okf-hazards.test.ts` | hazards: the type and the block `x-okf-hazard`, the levels and their order, a hazard without a level, with an unknown one, with a sign that names no file, a block with an unknown key, the reader without the extension, and the fields and message of a block `warning` |
| `packages/okf-index/test/scope.test.ts` | the scope of a reader: every bundle without a provider, a hidden bundle left out of the list, its slug, pages, outline, files, findings, the search, the suggestions, the tags and the types; the provider asked at every read; a scope that fails hides |
| `packages/okf-index/test/hazards.test.ts` | hazards in the index: the hazards of a bundle by level, the hazards of a page by relation, by link and across bundles by an id, the concepts of a hazard, nothing inherited over `contains`, nothing while the extension is off |
| `packages/okf-index/test/profile.test.ts` | the Structured Concept Profile in the index. Two bundles with the fields of bundle and page, the places of an id by its key, the best place, the relations of a page across bundles and the entries of a map (a concept of the type `OKF-Map`). Copies that differ, translations behind, the copies and translations of a page, the identity by id, a revision that went down from index to index, the copies of the espresso machine in `examples/` without a finding, the maps of a bundle and the structure of one with a linked map taken in once |
| `packages/okf-index/test/recent.test.ts` | the pages by their last change, the latest first, a filter of bundles, the limit, `since`, no index |
| `packages/okf-index/test/tags.test.ts` | the normal form of a tag, the steps of the cloud, the cloud of a bundle and across bundles, a set of bundles, the pages of a tag with address and markers, no index |
| `packages/okf-index/test/okf-trust.test.ts` | tiers, staleness, replacements, the worked example of the standard with a fixed clock |
| `packages/okf-index/test/search.test.ts` | query, weights, diacritics, facets, staleness at query time, "Current only", paging, suggestions, no index |
| `packages/okf-sources/test/source.test.ts` | checking a source, the list of sources, token variables |
| `packages/okf-sources/test/load.test.ts` | a directory, a zip file and a Git repository, each with one bundle or several; fetching only on change, failures, limits, the token as a header |
| `packages/okf-react/test/reading.test.tsx` | the renderer, the contract card, badges, banners and panels, the table of contents |
| `packages/okf-react/test/components.test.tsx` | findings, the findings of one bundle by file with filter, counts and the table of bundles, the list of sources, breadcrumb, neighbours and table of contents, "Linked from", count, bundle filter, facets, hits and paging of a search page |
| `packages/okf-react/test/graph.test.tsx` | the sizes of the drawing, legend and list from the graph of a bundle, the notices, the closed panel of the local graph, the empty image viewer |
| `packages/okf-react/test/tags.test.tsx` | the tag cloud with links, steps and counts in both languages, no tag, the pages of a tag |
| `packages/okf-react/test/accounts.test.tsx` | signing in, the first admin, the menu by role, the user management with API keys only for an agent, an account waiting for approval |
| `packages/okf-accounts/test/accounts.test.ts` | roles and permissions (also `styles`), what a guest may when the admin allows it, the first admin once, the checks of an account, passwords only as a hash, the last admin, API keys only for agents, who sends a request, no self-registration, the secret, the host of passkeys, the trusted origins, the sign-in limit per user name |
| `packages/okf-accounts/test/self-service.test.ts` | signing up off without a mode or e-mail, open and with approval, the confirmed address, the message to the admin, the approval, the rules of a new account, no answer that tells a known address, the captcha asked for, a forgotten password, none for a placeholder, a new address only after its link, an address given by the admin |
| `packages/okf-accounts/test/origins.test.ts` | the check of the origin of Better Auth outside its test mode: a local clone from any port of the own computer, a public address with only its own and the named origins |
| `packages/okf-accounts/test/limits.test.ts` | the request limits: the sliding window and the seconds to wait, each key apart, the defaults, the MCP requests running at the same time, the answer 429 |
| `packages/okf-embeddings/test/embeddings.test.ts` | the profile and its fingerprint, the check of a vector, the passages of a short and a long page, the store, the reconciliation (no change encodes nothing, a stop goes on, fingerprints stay apart), the ranking against an exhaustive comparison, the fusion, the files of a model with a wrong digest, and the service |
| `packages/okf-embeddings/test/model.test.ts` | the encoder with the real model: unit vectors, a passage in another language ranked first, the limit of tokens. Only with `OKF_TEST_MODELS=<directory>`, skipped otherwise |
| `packages/okf-comments/test/comments.test.ts` | the checks of the inputs, who sees (every account, guests when allowed), writes, answers, archives and reopens comments; the comments of a hidden bundle left out of every list and lookup; a removed author; the earlier table taken over |
| `packages/okf-react/test/comment-list.test.tsx` | the address of the place of a comment from the list |
| `packages/okf-react/test/comment-place.test.ts` | finding the place of a comment again by its excerpt: the stored place while it is there, a corrected text, nothing when no text is like enough or two are alike, the kind, an image by its file name |
| `packages/okf-next/test/comments-route.test.ts` | the routes of the comments with real sessions: by role, a guest who reads when the admin allows it and never writes, 401, 403, 404, 409, 413, a strict body, 429 over the limit |
| `apps/bundle-viewer/test/plugin-visibility.test.ts` | an approved plugin of a bundle hidden from guests: missing from the list, `marketplace.json`, its archive, the archive of the marketplace and its descriptor for a guest, there for a user |
| `packages/okf-next/test/bundle-visibility.test.ts` | the levels of the bundles: users and agents alike, the admin sees all, the file by the hash of the directory, a key or level that does not fit, and the bundles each role sees in the index, a guest outside of a request |
| `packages/okf-next/test/guest-access.test.ts` | the access of guests in `access.json`, a file that does not fit, the cookie of the own style variant, its route for a user and for a guest, and `/style.js` with it |
| `packages/okf-next/test/mcp-route.test.ts` | the limit of `/mcp` per agent account, 429 before the server |
| `packages/okf-next/test/instance-env.test.ts` | `OKF_TRUSTED_ORIGINS`, the five request limits, `OKF_SIGN_UP`, the mail server and the captcha from the environment, the texts of a message in both languages |
| `packages/okf-mcp/test/mcp.test.ts` | 401 without a key or with a session, 403, 413, 405 for GET and DELETE; tools, search, reading and a resource in the protocol 2026-07-28; the vocabulary in the description of `search`, search by tags and without words, one section of a page with its siblings, the pages changed last; the skills; clients of the 2025 era (SDK 2 and SDK 1); the comment tools over a store in memory. The concept of a page, the places of an id and the maps of a bundle on the two Fina manuals with the profile |
| `packages/okf-plugins/test/plugins.test.ts` | the zip file read with another library, the same bytes for the same files, a refused path; the links of a body; the plugins of bundles and of plugin concepts, a skill of another bundle, versions, a bundle without the profile whose plugin holds the skills it links, the manifests of Claude Code and Codex, references and links of a skill, both marketplaces, the instructions for an agent; the plugins of `examples/okf-review-skills` |
| `packages/okf-next/test/mcp-comments.test.ts` | the comments of the MCP tools with real accounts: the agent lists, reads, writes and answers; a user sees every comment |
| `packages/okf-styles/test/styles.test.ts` | the shipped variants and their token blocks, the font catalogue, the schema of a custom variant and what it refuses, CSS properties, attributes, the script, the contrast, the storage with choice, the own choice of a visitor, fall back and refusals |
| `packages/okf-next/test/paths.test.ts` | the addresses of accounts: where to return, the sign-in page, notices |
| `packages/okf-next/test/contract.test.ts` | the own address of a request, `llms.txt`, the OpenAPI document from a list of routes, the instructions for agents |
| `packages/okf-next/test/version.test.ts` | the commit and the time of the build from `OKF_COMMIT` and `OKF_BUILT_AT` |
| `packages/okf-next/test/sync-route.test.ts` | `POST /sync`: the instance token, the session of the admin from the own address, a token in the address, a failed reading, the state of each source (`read`, `cached`, `failed`), the trusted origins in place of the forwarded host, 429 over the limit |
| `apps/*/test/contract.test.ts` | the list of routes of each application against its route files (`test-support/routes.ts`), `/llms.txt`, `/agents.md` and `/openapi.json` with the address of the request |
| `packages/okf-react/test/labels.test.ts` | the labels in both languages: keys, placeholders, every finding code |
| `apps/bundle-viewer/test/app.test.ts` | the [OKF Viewer](../apps/bundle-viewer.md): configuration, the library file, folders and their tree, addresses, the type of an image, reading several sources, a new index only when a source changed, a missing library file, the copy in the data directory with its seed, the path of `OKF_BUNDLE` as a bundle that the start page opens, a directory of bundles or a zip file, a new seed when the path changes, folders written as an outline, the sources and the folders the admin changes, a cover image uploaded and deleted, the library file of `examples/`; the route of the plugins over the examples: the marketplace, the digest and the tag of an archive, 304, the instructions, 404, and the name of the marketplace |
| `apps/bundle-viewer/test/concept.test.ts` | where `/concept/<id>` leads: the highest revision, the language of the reader, the bundle asked for, the list when several tie or when asked |
| `apps/bundle-viewer/test/places.test.ts` | comments and ratings stay with their bundle when two bundles of the same name exchange their slugs; records on the address and an earlier table of ratings get their lasting identity, a bundle gone stays; no bundle changes. A comment on a concept with an id hangs on the id, follows its page when it moves, shows as a number on a copy in another bundle, and a comment on its route is adopted to the id |
| `tests/pipeline.test.tsx` | the way of [Using the packages](../guide/using-the-packages.md) |
| `tests/examples.test.ts` | the bundles of `examples/`: exactly the eight and the five faulty ones, the eight each read without an error, conformant, OKF 0.3, and no key `x-` left in any front matter but `x-okf-scp` in the two copies with the Structured Concept Profile; those are their bundles with the profile and nothing else, give every concept a URN `urn:uuid:` at revision 1, share a concept id exactly where their texts are the same, and else relate the page of the Fina S2 to that of the Fina S1 with `variant-of`. Each faulty bundle raises exactly its codes when read alone, and in the index together they raise the findings across bundles, `stale` and every other code but those named as not shown; `okf-review-skills` raises no finding and holds three skills and a plugin that names two of them |
| `tests/extensions.test.ts` | the extensions switched on and off: the register, the reader without the profile, without maps and without hazards, the index that leaves no trace of an extension that is off, the plugins, the tools of MCP and the instructions for agents |
| `tests/sources.test.ts` | from a list of sources to a searched index |
| `tests/backup.test.ts` | the backup service `docker/backup-loop.mjs --once`: its archive restores the accounts with their passwords, a comment with its reply and the library into a fresh directory; old archives stay while backups fail and go after one that succeeded |
| `tests/styles.test.ts` | the style sheet of `@okfmono/okf-react` compiled with the Tailwind CLI: tokens (also the colours of the graph), rules, utilities found through `@source`, no token without definition; with the fonts and the variants of `@okfmono/okf-styles` |
| `tests/knowledge.test.ts` | this bundle and the four bundles of `manuals/`: OKF 0.3, conformant, no finding, every page listed in its `index.md`, complete front matter |

# Browser tests

`apps/bundle-viewer/e2e/` holds the Playwright specs of the
[OKF Viewer](../apps/bundle-viewer.md) and the library they read
(`e2e/library/library.json`). `npm run test:e2e` builds the application,
starts it (port 3383) with a fresh `.data-e2e`, and runs
Chromium on a desktop and a phone, with axe (WCAG 2.1 AA) on every page.
The project "setup" (`e2e/accounts.setup.ts`) runs first: it
creates the first admin on the page to sign in with the setup token of
`playwright.config.ts`, a user and an agent with an API key, and
remembers the sessions in `.data-e2e/state`. `e2e/accounts.spec.ts` then
checks signing in, the gates, comments, the last admin, the page `/status`
with "Read now", `/sync` with and without the instance token, and the key read
over MCP with clients of the protocol 2026-07-28 and of the SDK 1,
with a comment written and listed over MCP, and a passkey added with a
virtual authenticator of Chromium, which asks to sign in again once the
sign-in is older than a day.
`e2e/ratings.spec.ts` checks the stars of a page for a guest, a user and
the admin, and `/favorites` with its slider.
The project "styles" (`e2e/styles.spec.ts`) runs after all others,
one test after another, because choosing a style variant changes every
page: the refusals for a guest and a user, a custom variant previewed and
applied by the admin with axe, and a custom variant saved in the editor and deleted.
They cover what Vitest cannot: the drawing of the graph, the local graph,
the panel of a page over the text and pinned, on a phone and on a wide
screen, full screen, the image viewer, folders and tiles, the language switch. The
workflow "Check" runs them after `npm run check`.

# Helpers and fixtures

`test-support/routes.ts`: `routeFiles()`, the route files of an `app/`
directory with their paths and methods. `test-support/helpers.ts`: `tempDir()` and `cleanUp()` for temporary
directories, `writeFiles()` and `makeBundle()` for small bundles,
`setIndex(dir, roots)` to configure the index on a temporary file,
`FIXTURES` (the directory of the example bundles), `CASE_SENSITIVE`
(whether the file system tells `a.md` from `A.md`) and
`upstreamBundles()`. The fixtures are described in
[Repository layout](../structure/repository-layout.md).

Six tests are skipped unless `OKF_TEST_BUNDLES` names a directory with the
example bundles `okf-acme-retail`, `okf-ga4`, `okf-stackoverflow`,
`okf-crypto-bitcoin` (from the OKF project), `getting-started` and
`showcase`.
