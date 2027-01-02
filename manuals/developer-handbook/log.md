# Update Log

## 2027-01-02
* **Update**: [Reading](interface/reading.md) says that `ImageViewer` opens links to images too.
* **Update**: [Reading](interface/reading.md) names `webImages` of `RenderContext`, with which images on other servers are loaded.

## 2027-01-01
* **Update**: [Releases and images](viewer/releases.md) says that the desktop app carries the version of the release.
* **Create**: [Rules in the desktop app](rules/rules-in-the-desktop-app.md) shows three ways to bring a rule into the app and how it works there. The map [Write a Rule](write-a-rule.md) takes it in.
* **Update**: [okf-index](packages/okf-index.md) names `unseen`, with which shared rules count although their bundle stands in no list.
* **Create**: a fifth map, [Write a Rule](write-a-rule.md), shows how the viewer checks more than OKF asks for. [A page or code](rules/page-or-code.md) helps to choose. [Write a rule page](rules/write-a-rule-page.md), [Examples of rule pages](rules/rule-page-examples.md), [How a rule page is read](rules/how-a-rule-page-is-read.md) and [Write rule pages with a program](rules/rule-pages-by-program.md) are about rules as pages. [Write a rule in code](rules/write-a-rule-in-code.md), [Examples of rules in code](rules/code-examples.md) and [What a rule and its check hold](rules/rule-and-check.md) are about built-in rules.
* **Update**: a layout has one more place for a picture, `settings-rules`, in [All keys, places and rules](layouts/reference.md). [okf-index](packages/okf-index.md) names `configureRules()`, the rules for all bundles, and [the frame for converters](converters/framework.md) can check with them.
* **Update**: [okf](packages/okf.md) and [okf-index](packages/okf-index.md) name `rule-pages`, the rules a bundle states itself. `bundleFindings()` and `countPageFindings()` moved from `read` to `findings`.
* **Update**: [okf](packages/okf.md) names `rules` and `checks`, and [okf-scp](packages/okf-scp.md) gives its check to `readBundle()` as `scpModule`.
* **Update**: [Findings, sources and status](interface/findings-and-sources.md) says that the codes and labels of the findings come from the register of the rules.
* **Update**: [Trust and concepts](interface/trust-and-concepts.md) names `SourceChangedNotice`, the notice about a source that changed after the check.
* **Update**: [Tiles, their pictures and frames](layouts/tiles-and-frames.md) says how a layout treats the small tiles of the new slider, and [The components of the viewer](interface/viewer-components.md) names `TileSize` and `TileArea`.
* **Update**: [Releases and images](viewer/releases.md#before-a-release) says that each release gets an entry on the page What's new of the bundle Welcome to the OKF Viewer.

## 2026-12-31
* **Update**: [The components of the viewer](interface/viewer-components.md) says where the layout of a PDF comes from, and a layout has one more place for a picture, `settings-print`, in [All keys, places and rules](layouts/reference.md).
* **Update**: [Findings, sources and status](interface/findings-and-sources.md) names `CoverageBars`, how complete a bundle is.
* **Update**: [Findings, sources and status](interface/findings-and-sources.md) names `OlderVersions`, the notes about earlier versions of OKF.
* **Update**: [The components of the viewer](interface/viewer-components.md), [okf](packages/okf.md) and [okf-index](packages/okf-index.md) say how the reader opens an index page.

## 2026-12-30
* **Update**: [The components of the viewer](interface/viewer-components.md) says how a map is laid out in pages for a PDF.
* **Update**: [Accounts and settings](interface/accounts-and-settings.md) says how `UserManager` lists the accounts.
* **Update**: [Style variants](interface/style-variants.md) describes the sixth layout, Terracotta. [How the interface is built](interface/overview.md) and [Test a change](viewer/tests.md) name it.
* **Update**: [Reading a page](interface/reading.md) says how `PageTurn` rolls the page away like paper.
* **Update**: the layout Rhino is called Hippo now, with the identifier `hippo`. A layout names the identifiers it had before in `formerIds`. [All keys, places and rules](layouts/reference.md) and [Style variants](interface/style-variants.md) say so.

## 2026-12-29
* **Update**: [Releases and images](viewer/releases.md) names the workflow `desktop.yml` of the desktop app.
* **Update**: the prop `account` of `HeaderMenu` may be null, for the desktop app. [Accounts and settings](interface/accounts-and-settings.md) says so.
* **Update**: a layout has one more place for a picture, `settings-vocabulary`, and the clouds show the other names of a tag or a type. [All keys, places and rules](layouts/reference.md) and [Tags and graph](interface/tags-and-graph.md) say so.
* **Update**: [Tags and graph](interface/tags-and-graph.md), [okf](packages/okf.md) and [okf-index](packages/okf-index.md) take in the definitions of types and tags, and the links on the bundle and the type of a page.
* **Update**: [Reading a page](interface/reading.md) names `tabIndex` of `Heading`.
* **Update**: [The components of the viewer](interface/viewer-components.md) says how a map becomes an e-book.
* **Update**: a layout has two more places for pictures, `welcome-maps` and `welcome-converters`, for two new chapters of the welcome page. [All keys, places and rules](layouts/reference.md) names them.
* **Update**: [Reading a page](interface/reading.md) describes `PageTurn`, `TurnLink` and `Unfold`.

## 2026-12-28
* **Create**: the handbook brings together four bundles that are gone now, Enhance OKF Viewer, UI components of the OKF Viewer, Build your own OKF app, and the part for developers of Connect Your Knowledge Sources. Its part for admins is in the bundle OKF Viewer Documentation. Every page has a new address.
* **Create**: four maps over the same pages, [Make a Layout](make-a-layout.md), [Change the Viewer](change-the-viewer.md), [Build Your Own App](build-your-own-app.md) and [Write a Converter](write-a-converter.md).
* **Create**: [Set up the repository](start/setup.md), [How the code is organised](start/code-organisation.md), [How the viewer works](viewer/how-it-works.md), [Add a feature](viewer/add-a-feature.md), [Test a change](viewer/tests.md), [Before you open a pull request](viewer/pull-request.md) and [Releases and images](viewer/releases.md).
* **Update**: [How the interface is built](interface/overview.md) takes in the page on the package `okf-react`, and [The framework for converters](converters/framework.md) the one on `okf-producer`. [All keys, places and rules](layouts/reference.md) is the former page Making a layout.
