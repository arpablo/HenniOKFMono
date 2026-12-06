# Third-party content

Two fixtures of this directory come from the Open Knowledge Format project,
https://github.com/open-knowledge-format/open-knowledge-format, commit
`527e81a` (read on 2026-11-30). They are licensed under the Apache License
2.0; the full text is in [LICENSE-APACHE-2.0](LICENSE-APACHE-2.0).

| Folder here | Source | Changes |
| --- | --- | --- |
| `okf-acme-retail/` | folder `bundles/acme_retail/` of the repository | the folder is renamed; the generated `viz.html` is left out; every other file is unchanged |
| `okf-appendix-a/` | "Appendix A: Worked example, an income statement" of `SPEC.md` of the repository | the files of the appendix as written there (`index.md`, `metrics/income-statement.md`, `computations/revenue.md`, `computations/profit.md`); added are stub files for the executor and attester paths the appendix names without content (`references/skills/run-on-bq.md`, `references/skills/run-dbt.md`, `references/attesters/sql-equality.py`, `references/attesters/dbt-binding.py`) |

The other fixtures here (`okf-02-legacy/`, `okf-01-legacy/`) are written
for this repository and fall under its license (Apache 2.0, see the root
`LICENSE`).
