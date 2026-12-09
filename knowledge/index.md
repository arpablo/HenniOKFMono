---
okf_version: "0.3"
title: HenniOKFMono
description: How this monorepo of packages for applications in the Open Knowledge Format is built, what each package does, how they fit together and how to work in it; written for people and for language models.
license: Apache-2.0
---

# HenniOKFMono

This repository holds reusable packages for applications that work with
bundles in the [Open Knowledge Format](https://okf.md) (OKF): folders of
Markdown pages with YAML front matter and an `index.md` per folder. The
packages read bundles, check them against the rules of OKF v0.3, index and
search them, and render their pages in React.

Two more bundles describe the application for those who use it, in
`manuals/`: **OKF Viewer Quickstart** in plain words for beginners, and
**OKF Viewer Manual** for every role. This folder is itself an OKF 0.3
bundle. It explains the repository to
whoever has to work in it, a person or a language model. A model that
reads it front to back knows the structure, the packages, their public
modules and the rules of the work before it opens a line of code.

# Reading order

1. [Start here](guide/start-here.md): what the repository is, in one page,
   and how to read this bundle.
2. [Repository layout](structure/repository-layout.md) and
   [Package graph](structure/package-graph.md): where everything lies and
   which package may use which.
3. The four packages under [Packages](packages/index.md), and the
   applications built from them under [Apps](apps/index.md).
4. The ideas behind them under [Concepts](concepts/index.md).
5. [Working in the repository](guide/working-in-the-repository.md) before
   changing anything.

# Sections

* [Guide](guide/index.md) - Start here, working in the repository, using the packages in an application, adding a package.
* [Structure](structure/index.md) - The layout of the repository and the dependencies between the packages.
* [Packages](packages/index.md) - One page per package: purpose, modules, exports, behaviour, tests.
* [Apps](apps/index.md) - The application under apps/: the OKF Viewer, which shows the bundles of configured sources in folders, or one configured path.
* [Concepts](concepts/index.md) - OKF as the packages read it, trust and lifecycle, sources, the index and the search.
* [Reference](reference/index.md) - The 93 consumer rules of OKF v0.3, the finding codes, the tests.
* [Changes](log.md) - What changed in this bundle, newest first.
