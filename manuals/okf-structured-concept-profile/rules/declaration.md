---
type: Specification
title: Declaring the profile
description: The root index.md names the version of the profile and the language of the bundle.
tags: [profile, declaration, root]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: declaration
x-scp-revision: 2
---

# The key `x-scp-profile`

A bundle uses the profile when the front matter of its root `index.md`
has the key `x-scp-profile` with the version of the profile as a
quoted string:

```yaml
---
okf_version: "0.3"
title: Plant handbook
x-scp-profile: "0.1"
x-scp-lang: de
---
```

* A producer MUST quote the version, as OKF asks for every value that
  looks like a number.
* A consumer MUST apply the rules of the profile only to a bundle that
  declares it. In a bundle without the declaration, keys `x-scp-...`
  are ordinary extension keys: kept and shown, nothing more.
* A consumer that does not know the declared version SHOULD apply the
  rules of the newest version it knows and report `scp-version-unknown`.

The profile belongs to OKF v0.3. A bundle that declares an earlier
`okf_version` may still declare the profile; the rules do not depend on
the version of OKF.

# The key `x-scp-lang` at the root

The language of the bundle, as a BCP 47 tag (see
[Language](language.md)). It is the language of every page that names
none of its own. A producer SHOULD set it.

# The key `x-scp-bundle-id` at the root

Optional. The same value in every language version of a bundle that is
translated as parallel bundles (see [Language](language.md)).

# Pages without a concept

An `index.md` below the root has no front matter in OKF and so no
concept id; neither has a `log.md`. The root `index.md` declares the
profile but is not a concept and carries no `x-scp-id`. The profile
gives an identity only to concepts, the pages with a `type`.
