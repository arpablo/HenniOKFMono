---
okf_version: 0.9
title: Faulty OKF bundle
description: A bundle that breaks the rules of OKF on purpose, so that every finding of the reader can be seen and checked. Each page names the findings it should raise.
license: CC-BY-4.0
---

This bundle is broken on purpose. Each page breaks one or a few rules of
OKF and says which findings the reader should report for it. The root
itself declares `okf_version: 0.9` without quotes, which raises
`value-unquoted` and `okf-version-unknown`.

The bundle `faulty-okf-no-index` shows the findings of a bundle without a
root `index.md`. Two findings are not shown here. `path-fallback` needs a
bundle of OKF 0.2 or earlier, so it lies in `faulty-okf-no-index`.
`path-case-clash` needs two files whose names differ only by case, which
a Mac cannot hold in one folder.

* [Front matter](front-matter/index.md) - Pages whose front matter cannot be read or does not make a concept.
* [Values](values/index.md) - Values of the wrong shape, outside their vocabulary or of an earlier version.
* [Provenance](provenance/index.md) - Actors, times, sources and verifications that cannot be read.
* [Paths and links](paths/index.md) - Path fields, links and images that lead nowhere or out of the bundle.
* [Computations](computations/index.md) - Attested Computations without runtime, attester or a single computation.
* [Reserved files](reserved/index.md) - An `index.md` and a `log.md` below the root with front matter.
* [Due for review](trust/index.md) - A page whose review date has passed.
