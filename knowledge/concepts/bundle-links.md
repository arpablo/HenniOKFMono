---
type: Concept
title: Links between bundles
description: The URI scheme okf-bundle for a link from a page of one bundle to a page of another bundle known to the same application, how it is parsed, stored and rendered.
tags: [links, resolver, bundles]
generated: { by: claude-code/2.1.337, at: "2026-12-06T06:00:00Z" }
---

# The scheme

A link `okf-bundle:<bundle>/<path>#<fragment>` leads from a page of one
bundle to a page of another bundle known to the same application.
`<bundle>` is the slug of the target bundle, `<path>` the path of the
page in it (with or without `.md`; a folder stands for its `index.md`),
`<fragment>` an optional anchor.

```markdown
See [mounting](okf-bundle:other-bundle/setup/mounting#step-2).
```

The scheme is not part of OKF: it is an agreement of these packages
(`BUNDLE_SCHEME` in `@okfmono/okf/resolve`). A reader that does not know
it shows the link as an unknown scheme. The value is unconfirmed; see
decision 3 in `context/decisions.md`.

# How it travels

1. `resolve()` recognizes the scheme and `parseBundleLink()` splits it
   into bundle, path and fragment.
2. `readBundle()` lists the links of a bundle in `bundleLinks`; whether
   the target exists is known only with all bundles.
3. `buildIndex()` resolves them once every bundle is read and stores them
   in the table `bundle_link`, with the candidates of the page for a
   target that is gone.
4. `bundleLinkHref()` of `@okfmono/okf-index/view` gives the address of
   the target page, or null for a broken link; `OkfMarkdown` receives it as
   `RenderContext.bundleLink` and renders a broken one as marked text.
