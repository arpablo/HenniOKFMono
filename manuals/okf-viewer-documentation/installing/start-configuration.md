---
type: Guide
title: The start configuration
description: How a path or a library file fills the library on the first start, with sources, folders and a title, also with Docker.
tags: [configuration, library, sources, folders]
generated: { by: claude-code/2.1.358, at: "2026-12-30T11:01:00Z" }
---

# The very first start

On its very first start the viewer needs to know what to show. You tell it
with one path or with a small JSON file. After that, the admin changes
everything in the browser, and this file is never read again.

# Two ways to start

| You have | You give | Good for |
| --- | --- | --- |
| one bundle, a folder of bundles or a zip file | its path: `npm run viewer -- <path>` or `OKF_BUNDLE=<path>` | a quick look, developing a bundle |
| several sources, folders, a title | a **library file**: `npm run viewer -- <file>.json` or `OKF_LIBRARY=<file>` | everything else |

Both only **seed** the library: on the first start the viewer writes it
to `library.json` in the data directory, and from then on the admin
changes sources and folders in the browser
([Adding a Git repository](../running/git-sources.md), [Folders](../running/folders.md)). When
both variables are set, `OKF_BUNDLE` wins.

# One path

A path is enough when the viewer is to show what lies in one place:

- a folder with an `index.md` at its top is **one bundle**; the start
  page opens it at once;
- a folder whose subfolders hold Markdown files is a **folder of
  bundles**; each subfolder is one bundle, named after it;
- a file ending in `.zip` is one bundle.

```bash
npm run viewer -- examples                  # the example bundles
npm run viewer -- examples/fina-s1          # one of them
```

A path makes a library with one source and no folders.

# The library file

A JSON file with three fields:

| Field | Meaning |
| --- | --- |
| `title` | optional: the name on the start page and in the tab of the browser; without it "OKF Viewer" |
| `sources` | required: where the bundles come from, a list |
| `folders` | optional: the folders and which bundles stand in them, a list |

Relative paths count from the folder of the library file.

## The smallest library

```json
{
  "title": "Our handbooks",
  "sources": [
    { "id": "handbooks", "kind": "directory", "directory": "handbooks", "layout": "collection" }
  ]
}
```

## Sources

Each source has an `id` (lowercase letters, digits and hyphens) and a
`kind`:

| `kind` | Fields | Holds |
| --- | --- | --- |
| `directory` | `directory`, `layout` | a folder on the server |
| `zip` | `file` | one bundle in a zip file |
| `git` | `url`, `layout`, optionally `ref`, `path`, `tokenVariable` | a Git repository |
| `service` | `url`, optionally `tokenVariable` | a web service that lists its bundles at `url` |

`layout` says whether the place holds one bundle (`bundle`) or one
bundle per subfolder (`collection`). The slug of a bundle, its part of
the address and its name in the folders, comes from the name of its
folder. A single bundle takes the name of its folder, of its zip file
without `.zip`, or of the last part of the `path` or the address of its
repository. A web service gives each of its bundles a name.

```json
"sources": [
  { "id": "handbooks", "kind": "directory", "directory": "handbooks", "layout": "collection" },
  { "id": "lamp", "kind": "zip", "file": "lamp.zip" },
  { "id": "docs", "kind": "git", "url": "https://<host>/<owner>/<repo>.git",
    "ref": "main", "path": "bundles", "layout": "collection",
    "tokenVariable": "OKF_SOURCE_DOCS" },
  { "id": "notes", "kind": "service", "url": "https://<subdomain>.<domain>/okf/bundles",
    "tokenVariable": "OKF_SOURCE_NOTES" }
]
```

The token of a private repository or service never stands in the file: the source
names the variable of the environment that holds it, starting with
`OKF_SOURCE_` ([Settings](../reference/settings.md)).

## Folders and what is in them

A folder has a `name` and the list `bundles` with the slugs of the
bundles in it. Three more fields are optional.

| Field | What it holds | Without it |
| --- | --- | --- |
| `description` | one line of up to 240 characters, shown on the tile and on the page of the folder | the tile names what is inside |
| `image` | the path of a cover image, JPEG, PNG or WebP up to 10 MB, relative to the library file | the tile shows the photo of a folder |
| `layout` | the identifier of the [layout](../running/folders.md#a-layout-for-a-folder) of the folder and its bundles, such as `hippo` or the name of a custom variant | the layout of the folder above, else the general one |

Folders only order: a bundle may stand in several folders or in none,
and a bundle in no folder shows on the start page as a card of its own.
At most three levels and 200 folders. Names are unique among siblings.

Folders can be written in two ways, which may be mixed.

**As an outline.** A folder holds its subfolders in `folders`. The `id`,
the part of the address of the folder (`/folders/<id>`), may be left
out. It then comes from the name, as when the admin creates a folder:
"Maschinen & Geräte" becomes `maschinen-gerate`, and a second
"Lampen" becomes `lampen-2`.

```json
"folders": [
  {
    "name": "Machines",
    "description": "Manuals for everything with a plug.",
    "image": "covers/machines.jpg",
    "bundles": ["fina-s1"],
    "folders": [
      { "name": "Espresso", "bundles": ["fina-s1", "fina-s2"] },
      { "name": "Lamps", "bundles": ["lamp"] }
    ]
  },
  { "name": "Handbooks", "bundles": ["okf-viewer-documentation", "introducing-okf-viewer"] }
]
```

**Flat.** Every folder stands in one list, with its `id`. A subfolder
names its folder in `parent`. This is the form in which the viewer keeps
the folders in `library.json`: an outline is turned into it on the
first start.

```json
"folders": [
  { "id": "machines", "name": "Machines", "description": "Manuals for everything with a plug.",
    "image": "covers/machines.jpg", "bundles": ["fina-s1"] },
  { "id": "espresso", "name": "Espresso", "parent": "machines", "bundles": ["fina-s1", "fina-s2"] },
  { "id": "lamps", "name": "Lamps", "parent": "machines", "bundles": ["lamp"] },
  { "id": "handbooks", "name": "Handbooks", "bundles": ["okf-viewer-documentation", "introducing-okf-viewer"] }
]
```

Give the `id` yourself when the address of a folder must stay the same,
for instance because people keep links to it.

## A full example

```json
{
  "title": "Workshop library",
  "sources": [
    { "id": "machines", "kind": "directory", "directory": "bundles/machines", "layout": "collection" },
    { "id": "lamp", "kind": "zip", "file": "bundles/lamp.zip" },
    { "id": "manuals", "kind": "git", "url": "https://<host>/<owner>/<repo>.git",
      "path": "manuals", "layout": "collection" }
  ],
  "folders": [
    {
      "id": "workshop",
      "name": "Workshop",
      "image": "covers/workshop.jpg",
      "folders": [
        { "name": "Espresso machines", "bundles": ["fina-s1", "fina-s2"] },
        { "name": "Lighting", "bundles": ["lamp"] }
      ]
    },
    { "name": "Handbooks", "bundles": ["okf-viewer-documentation", "introducing-okf-viewer"] }
  ]
}
```

The library of the examples of the repository, `examples/library.json`,
is another one to copy from.

# The libraries in the image

The Docker image brings three library files. `OKF_LIBRARY` names one of them.

| `OKF_LIBRARY` | The library starts with |
| --- | --- |
| `/app/seed/library.json` (the default) | nothing, the admin adds sources |
| `/app/examples/library.json` | the example bundles and the documentation, from the image |
| `/app/examples/library-github.json` | more example bundles and the documentation, fetched from two public repositories on GitHub |

# One bundle with Docker

A viewer for a single bundle, such as a handbook, needs no library file. Do
this before the first start.

1. Put the bundle on the server, such as into `/srv/handbook/`, readable for
   UID 1000.
2. Mount it into the container with a line under `volumes` in the Compose
   file.

   ```yaml
       volumes:
         - ${OKF_DATA_DIR:-/srv/okf-bundle-viewer}:/data
         - /srv/handbook:/bundle:ro
   ```

3. Name it in `docker/.env` with `OKF_BUNDLE=/bundle`. For a zip file, mount
   the file and name it, such as `/bundle.zip`.

The library then holds one source with the id `bundle`. You can add more
later. With a second bundle or a folder, the start page shows the tiles
again.

# When something is wrong

The viewer never refuses a library file for one faulty entry: it leaves
out the faulty source or folder, and the page **About this viewer**
names why, such as a folder whose parent does not exist or two folders
of the same name. A file that is not JSON or has no list `sources` is
not taken at all. The viewer then keeps the last library it read.

A folder that names a bundle which is not in the library shows without
it. The admin sees the name under [Folders](../running/folders.md) and can
remove it.

# Starting afresh

The data directory notes which path or library file seeded it. Start
with **another** path or file and the library is seeded anew. The old
one stays as `library.previous.json` in the data directory. A changed
**content** of the same library file is not taken, because the admin may
have changed the library since: delete `library.json` in the data
directory to take it.
