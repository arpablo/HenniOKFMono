# Faulty bundles

These five bundles break the rules on purpose. They show the checks of
the reader. Each page says which findings it should raise, and the viewer
lists them on the page and on the status page.

| Folder | What it breaks |
| --- | --- |
| `faulty-okf/` | the rules of OKF: front matter, values, provenance, paths, links and images, computations, reserved files, a review date that has passed |
| `faulty-okf-no-index/` | a bundle without a root `index.md`, and so without a version, with a path that resolves only from the root |
| `faulty-scp/` | the rules of the OKF Structured Concept Profile: ids, revisions, languages, the retired key `role` and relations, and a translation behind its concept; maps without structure, with entries that lead nowhere and in a cycle; and hazards without a level, with an unknown one, with a sign that is missing, and a relation `has-hazard` to a page that is no hazard; and embeds in running text, of a page that is no concept, of a section that is not there, in a cycle, nested too deep and in another language; and definitions of types and tags with an alias that is taken or cannot be read; and a rule with an unknown severity |
| `faulty-scp-copy/` | a second bundle with a copy of a concept of `faulty-scp` that reads differently, and a root language that cannot be read |
| `faulty-scp-root/` | a root whose block `x-okf-scp` is no mapping, so that the profile is not read |

Together they raise every finding code of the reader and the index with
three kinds of exception. `path-case-clash` needs two file names that
differ only by case, which a Mac cannot keep in one folder.
`scp-revision-decreased` needs an earlier reading, and `faulty-scp-copy`
says how to raise it. The codes of the application concern sources and
sizes, not a bundle.

To see them in the OKF Viewer, in the root of the repository:

```bash
npm run viewer                       # examples/library.json, folder Faulty bundles
npm run viewer -- faulty-examples    # this folder alone, one bundle per subfolder
```

## Licence

The five bundles were written for this repository and are licensed under
the Creative Commons Attribution 4.0 International License (CC BY 4.0),
https://creativecommons.org/licenses/by/4.0/.
