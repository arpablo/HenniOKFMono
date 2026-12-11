# Example bundles

Bundles in the [Open Knowledge Format](https://okf.md) to try the packages
and the applications with. Each folder is one bundle. The eleven in the
first table are read as OKF 0.3 and are conformant. The five in the
second break the rules on purpose (`tests/examples.test.ts`).

| Folder | What it is | License |
| --- | --- | --- |
| `okf-acme-retail/` | the example bundle of the OKF project: tables, metrics, policies, skills and Attested Computations of an invented retailer, with trust fields | Apache 2.0 |
| `okf-ga4/` | the example bundle of the OKF project over the Google Analytics 4 sample data set | Apache 2.0 |
| `okf-stackoverflow/` | the example bundle of the OKF project over the Stack Overflow data set | Apache 2.0 |
| `okf-crypto-bitcoin/` | the example bundle of the OKF project over the Bitcoin blockchain data set | Apache 2.0 |
| `fina-s1/` | "Portafilter espresso machine Fina S1": the operating manual of an invented espresso machine in 32 pages, with photos, warning blocks, a glossary and trust fields | CC BY 4.0 |
| `fina-s2/` | "Portafilter espresso machine Fina S2": the manual of a variant of the Fina S1 with a steam boiler in place of the thermoblock; most pages are those of `fina-s1` | CC BY 4.0 |
| `fina-s1-scp/`, `fina-s2-scp/` | copies of `fina-s1` and `fina-s2` that use the OKF Structured Concept Profile (draft 0.2, `manuals/okf-structured-concept-profile`): the map `x-okf-scp` with a concept id (`urn:uuid:…`) and a revision on every concept; pages with the same text in both manuals share their id, the others of the Fina S2 name their page of the Fina S1 with `variant-of`. Both hold the same map `first-espresso.md`, a reading path for the first cup (`type: OKF-Map`). Their safety messages are pages of the type `OKF-Hazard` under `safety/hazards/`, and the pages they belong to name them with the relation `has-hazard` and embed each where it stood in the text, with a link of the title `embed` | CC BY 4.0 |
| `fina-s1-scp-de/`, `fina-s2-scp-de/` | German translations of `fina-s1-scp` and `fina-s2-scp` as parallel bundles: every page carries the concept id, revision and relations of its English page, the root the language `de`, so the viewer shows both languages as one concept. Pages the two manuals share read the same in both translations | CC BY 4.0 |
| `fina-scp-combined/` | the four bundles above with the profile in one bundle, a folder for each, the German pages with the language `de`. A page that is the same for both machines stands only once, in the folder of the Fina S1. One map for each former bundle gives its manual (`maps/`). The links of six pages of the Fina S2 to shared pages find no target (`link-broken`), because a link keeps the text of its former bundle | CC BY 4.0 |
| `okf-review-skills/` | "Review skills for OKF bundles": three skills for an agent that reviews a bundle against OKF 0.3, against the OKF Structured Concept Profile and against a set of writing rules, each a concept of the type `OKF-Skill`. A concept of the type `OKF-Plugin` names two of them, and a guide says how to use them. The viewer offers them as plugins for Claude Code and Codex at `/plugins` | CC BY 4.0 |

The bundles `faulty-…` show the checks of the reader. Each page says
which findings it should raise, and the viewer lists them on the page and
on the status page.

| Folder | What it breaks |
| --- | --- |
| `faulty-okf/` | the rules of OKF: front matter, values, provenance, paths, links and images, computations, reserved files, a review date that has passed |
| `faulty-okf-no-index/` | a bundle without a root `index.md`, and so without a version, with a path that resolves only from the root |
| `faulty-scp/` | the rules of the OKF Structured Concept Profile: ids, revisions, languages, the retired key `role` and relations, and a translation behind its concept; maps without structure, with entries that lead nowhere and in a cycle; and hazards without a level, with an unknown one, with a sign that is missing, and a relation `has-hazard` to a page that is no hazard; and embeds in running text, of a page that is no concept, of a section that is not there, in a cycle, nested too deep and in another language |
| `faulty-scp-copy/` | a second bundle with a copy of a concept of `faulty-scp` that reads differently, and a root language that cannot be read |
| `faulty-scp-root/` | a root whose block `x-okf-scp` is no mapping, so that the profile is not read |

Together they raise every finding code of the reader and the index with
three kinds of exception. `path-case-clash` needs two file names that
differ only by case, which a Mac cannot keep in one folder.
`scp-revision-decreased` needs an earlier reading, and `faulty-scp-copy`
says how to raise it. The codes of the application concern sources and
sizes, not a bundle.

Where they come from and what was changed is in
[THIRD-PARTY.md](THIRD-PARTY.md). In every bundle the extension keys of
the front matter (`x-…`) are removed; nothing else is changed. Only the
copies `-scp` and their German translations `-scp-de` carry the map
`x-okf-scp` of the profile.

To see all of them in the OKF Viewer, in the root of the repository:

```bash
npm run viewer                  # examples/library.json, with its folders
npm run viewer -- examples      # this folder alone, one bundle per subfolder
```

`library.json` names this folder as one source with one bundle per
subfolder, and `../knowledge`, the bundle that explains this repository,
as a second; it sorts the bundles into four folders: the OKF project,
OKF Samples (the espresso machine and the faulty bundles of OKF), SCP
Samples (the espresso machine with the profile, in English and German, and the faulty bundles of
the profile), and Knowledge.

`library-github.json` names the same two folders of this repository on
GitHub, `main`, with the token in `OKF_SOURCE_OKFMONO`, and the same
folders. As the seed of an instance it brings every push without a new
image: the viewer fetches them anew. One of them alone:

```bash
npm run viewer -- examples/fina-s1
OKF_BUNDLE=../../examples/fina-s1 npm run dev --workspace=apps/bundle-viewer
```

`npm run viewer` counts a relative path from the directory it is called
in. With `OKF_BUNDLE` it counts from the working directory of the server,
which `npm run dev --workspace=…` sets to `apps/<name>/`.
