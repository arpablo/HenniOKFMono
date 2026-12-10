# Example bundles

Bundles in the [Open Knowledge Format](https://okf.md) to try the packages
and the applications with. Each folder is one bundle; every one of them is
read as OKF 0.3 and is conformant (`tests/examples.test.ts`).

| Folder | What it is | License |
| --- | --- | --- |
| `okf-acme-retail/` | the example bundle of the OKF project: tables, metrics, policies, skills and Attested Computations of an invented retailer, with trust fields | Apache 2.0 |
| `okf-ga4/` | the example bundle of the OKF project over the Google Analytics 4 sample data set | Apache 2.0 |
| `okf-stackoverflow/` | the example bundle of the OKF project over the Stack Overflow data set | Apache 2.0 |
| `okf-crypto-bitcoin/` | the example bundle of the OKF project over the Bitcoin blockchain data set | Apache 2.0 |
| `fina-s1/` | "Portafilter espresso machine Fina S1": the operating manual of an invented espresso machine in 32 pages, with photos, warning blocks, a glossary and trust fields | CC BY 4.0 |
| `fina-s2/` | "Portafilter espresso machine Fina S2": the manual of a variant of the Fina S1 with a steam boiler in place of the thermoblock; most pages are those of `fina-s1` | CC BY 4.0 |
| `fina-s1-scp/`, `fina-s2-scp/` | copies of `fina-s1` and `fina-s2` that use the OKF Structured Concept Profile (draft 0.1, `manuals/okf-structured-concept-profile`): the map `x-okf-scp` with a concept id (`urn:uuid:…`) and a revision on every concept; pages with the same text in both manuals share their id, the others of the Fina S2 name their page of the Fina S1 with `variant-of`. Both hold the same map `first-espresso.md`, a reading path for the first cup (`role: map`) | CC BY 4.0 |

Where they come from and what was changed is in
[THIRD-PARTY.md](THIRD-PARTY.md). In every bundle the extension keys of
the front matter (`x-…`) are removed; nothing else is changed. Only the
two copies `-scp` carry the map `x-okf-scp` of the profile.

To see all of them in the OKF Viewer, in the root of the repository:

```bash
npm run viewer                  # examples/library.json, with its folders
npm run viewer -- examples      # this folder alone, one bundle per subfolder
```

`library.json` names this folder as one source with one bundle per
subfolder, and `../knowledge`, the bundle that explains this repository,
as a second; it sorts the bundles into three folders: the OKF project,
Machines, and Knowledge.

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
