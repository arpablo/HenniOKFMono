# apps/

Applications built from the packages of this repository live here, one
folder each with its own `package.json`.

| Folder | What |
| --- | --- |
| `bundle-viewer/` | a web application that shows the OKF bundles of the sources of a library file (`OKF_LIBRARY`), in folders, or one bundle (`OKF_BUNDLE`), with tag cloud and graph; see `bundle-viewer/AGENTS.md` |
| `obsidian-okf/` | a converter from a vault of Obsidian to a bundle, as a web service or into a folder or Git repository (`npm run obsidian`), the example for `@okfmono/okf-producer`; see its `README.md` |
| `csv-okf/` | a converter from a table in a CSV file to a bundle with a page per row (`npm run csv`); see its `README.md` |

To build an application of your own here, start from a step of the
tutorial, as `tutorial/README.md` describes. For a coding agent the skill
`.claude/skills/okf-app-building/` holds the way from the first copy to the
last check.
