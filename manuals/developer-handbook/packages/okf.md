---
type: Reference
title: okf
description: The reading core. It reads a bundle, resolves its links and names what does not follow OKF.
tags: [packages, reference, bundle]
generated: { by: claude-code/2.1.358, at: "2027-01-01T16:30:00Z" }
---

`@okfmono/okf` turns a folder of Markdown files into data. It needs no
index, no server and no browser. [Step 1](../tutorial/step-1-check.md) uses nothing
else.

# Modules

| Module | What it gives |
| --- | --- |
| `bundle` | `readBundle()` reads one bundle. `findBundles()` finds the bundles in a folder, and `realFile()` gives the path of a file only if it lies inside the bundle. |
| `findings` | `conformance()` says whether a bundle follows OKF 0.3, `countBySeverity()` counts the findings. |
| `rules` | `RULE_MODULES` holds every rule behind a finding, in modules by topic, with severity, source and labels. |
| `checks` | `BUNDLE_CHECKS` holds the checks of a bundle that was read, one per module of rules. |
| `checks/module` | `checkModule()` joins rules with a check of your own. The reader of bundles takes it in its option `modules`. |
| `front-matter` | `splitFrontMatter()` and `parseFrontMatter()` read the head of a single file. |
| `markdown` | `bodyFacts()` gives the links, images and headings of a text, `sections()` its sections, `visibleText()` its plain text. |
| `trust` | `pageTrust()` computes the trust tier, the staleness and the lifecycle of a page for a given moment. |
| `yaml-text` | `setKeys()` and `appendVerified()` change single keys of the front matter and leave every other line as it is. [Step 5](../tutorial/step-5-team-wiki.md) writes with them. |
| `maps` | `readMaps()` reads the concepts of the type `OKF-Map`, `readListing()` what any other page lists. |
| `hazards` | `readHazards()` reads the concepts of the type `OKF-Hazard`. |
| `rule-pages` | `readRule()` reads the block of a page of the type `OKF-Rule`, `ruleConcerns()` says whether a rule is about a concept, `unmetConditions()` what the concept lacks. |
| `vocabulary` | `definedKind()` says whether a page defines a type or a tag, `readAliases()` gives its other names. |
| `embeds` | `resolvedBody()` gives a text with its embedded pages set in. |
| `zip-writer` | `zipFiles()` packs texts and bytes into a zip file. The same files always give the same bytes. |
| `extensions` | `extensionSet()` names which extensions are on. A bundle is then read with or without them. |

# Good to know

No function here changes a file. `setKeys()` and `appendVerified()` take a
text and return a text. Writing it is the work of your application.
