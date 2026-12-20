---
type: Reference
title: Helpers and icons
description: "The small modules the components share. Icons, the two label sets, languages and formatting, placeholders filled with React nodes, and the shapes of media and lookups."
tags: [components, icons, labels, i18n, reference]
generated: { by: claude-code/2.1.353, at: "2026-12-20T15:00:00Z" }
---

# Icons

`icons.tsx` holds line icons drawn as SVG with the class `okf-icon`. Each
takes only `className`. An icon stands
beside a word and never carries a meaning alone.

| Icon | What it stands for |
| --- | --- |
| `ReviewedIcon` | human-reviewed, a check in a circle |
| `ConfirmedIcon` | machine-confirmed, a check in a square |
| `UnverifiedIcon` | unverified, an empty dashed circle |
| `ClockIcon` | due for review |
| `ArchiveIcon` | deprecated |
| `DraftIcon` | draft or another status |
| `SpeechIcon` | a place with comments |
| `GraphIcon`, `TagIcon`, `TypeIcon`, `FindingIcon`, `HazardIcon`, `PluginIcon` | the views of a bundle |
| `HomeIcon` | the start page of a bundle, or the featured bundle |
| `FolderIcon` | a folder of the library in a path |
| `PersonIcon`, `GroupIcon`, `GearIcon`, `ToolIcon` | the forms of an actor, and the settings |
| `CloseIcon`, `PaletteIcon` | closing, and the style variants |

# Labels and languages

| Module | What it holds |
| --- | --- |
| `labels-en.ts` | `okfEn`, the English labels, and their type `OkfLabels` |
| `labels-de.ts` | `okfDe`, the German labels |
| `i18n.ts` | `LOCALES`, `Locale`, `DEFAULT_LOCALE`, `INTL_LOCALE`, `isLocale`, `toLocale` and `format`, which fills placeholders such as `{count}` in a label |
| `fill.tsx` | `fill`, which fills placeholders with React nodes, such as a link inside a sentence |

German stands only in `labels-de.ts` and in the files `de.ts` of the
applications (`AGENTS.md`, "Language").

# Shapes and lookups

| Module | What it holds |
| --- | --- |
| `media-view.ts` | `MediaView`, the shape of a file to embed or link |
| `path-field.tsx` | `Lookup`, which finds a page of the bundle by its file, with address and title, or a file the media route serves. `PathFieldView` stands beside it. |
| `time.tsx` | `formatInstant` and `Instant` |
| `auth-client.ts` | `authClient`, the client of Better Auth |
