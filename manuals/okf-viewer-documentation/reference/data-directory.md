---
type: Guide
title: The data directory
description: Every file the viewer keeps, which of them the backup holds, and where the directory lies.
tags: [data-directory, files, backup, reference]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:00:00Z" }
---

# Everything the viewer keeps

Everything the viewer keeps lies in one directory. It belongs to the viewer
alone. Your bundles stay where they are, and comments and ratings lie here
beside them, never inside them.

| Installation | Where it lies |
| --- | --- |
| with npm | `apps/bundle-viewer/.data` in the folder of the viewer |
| with Docker on your own computer | a volume of Docker, `/data` in the container |
| on a server | `/srv/okf-bundle-viewer`, or the folder in `OKF_DATA_DIR` |

`OKF_DATA` names another directory for a viewer without Docker.

# The files

| File | Content | In the backup |
| --- | --- | --- |
| `library.json` | the sources and folders, as the admin changes them | yes |
| `library-seed.json` | which library file or path seeded it | yes |
| `library.previous.json` | the library before it was seeded anew from another seed | no |
| `visibility.json` | who sees which bundle | yes |
| `access.json` | what guests may | yes |
| `featured.json` | the bundle or map in focus | yes |
| `extensions.json` | the switches of the extensions and features | yes |
| `vocabulary.json` | the shared vocabulary and the bundles left out of it | yes |
| `rules.json` | the bundle with the rules for all bundles and the bundles left out of them | yes |
| `print.json` | the layout every PDF starts with | yes |
| `display.json` | the height of icons | yes |
| `visits.json` | the number of visits per day | yes |
| `users/` | accounts, sessions, API keys, comments, ratings and the session secret | yes |
| `styles/` | the chosen and the custom layouts | yes |
| `folder-images/` | the cover images the admin uploaded | yes |
| `plugin-releases/` | the approved plugins | yes |
| `backup-state.json` | when the backup last ran, and whether it succeeded | no |
| `index.sqlite` | the search index | no, built anew |
| `storage/` | the fetched Git repositories and unpacked zip files | no, fetched anew |
| `models/`, `semantic/` | the model and the vectors of the semantic search | no, made anew |

The index is built anew when it is missing, no longer matches the sources or
comes from another version of the viewer.
