---
type: Specification
title: Declaring the profile
description: The root index.md names the version of the profile and the language of the bundle.
tags: [profile, declaration, root]
generated: { by: claude-code/2.1.345, at: "2026-12-11T08:00:00Z" }
x-okf-scp:
  id: urn:uuid:2e9b5d17-8a3c-4f60-9c4e-7b1a06d5f382
  revision: 6
---

# The block `x-okf-scp`

Every key of the profile lies in one block, a YAML mapping that is the value of the extension
key `x-okf-scp`, at the root and on a page. The keys in the block need no
prefix `x-` of their own: OKF names extension keys by their key at the
top level. In these pages `x-okf-scp.id` stands for the key `id` in that
block.

* The value of `x-okf-scp` MUST be a mapping. Where it is not, a consumer
  reports `scp-not-mapping` and reads the page as without the profile.
* A consumer ignores a key in the block that the version of the profile
  does not define, keeps it, and reports `scp-key-unknown`. A later
  version of the profile may define more keys; a producer MUST NOT add
  keys of its own to the block, but may add its own extension keys beside
  it, as OKF allows.

# The key `x-okf-scp.profile`

A bundle uses the profile when the front matter of its root `index.md`
has the key `x-okf-scp.profile` with the version of the profile as a
quoted string:

```yaml
---
okf_version: "0.3"
title: Plant handbook
x-okf-scp:
  profile: "0.2"
  lang: de
---
```

* A producer MUST quote the version, as OKF asks for every value that
  looks like a number.
* A consumer MUST apply the rules of the profile only to a bundle that
  declares it. In a bundle without the declaration, the key `x-okf-scp`
  is an ordinary extension key: kept and shown, nothing more.
* A consumer that does not know the declared version SHOULD apply the
  rules of the newest version it knows and report `scp-version-unknown`.

The profile belongs to OKF v0.3. A bundle that declares an earlier
`okf_version` may still declare the profile; the rules do not depend on
the version of OKF.

# The key `x-okf-scp.lang` at the root

The language of the bundle, as a BCP 47 tag (see
[Language](language.md)). It is the language of every page that names
none of its own. A producer SHOULD set it.

# Pages without a concept

An `index.md` below the root has no front matter in OKF and so no
concept id; neither has a `log.md`. The root `index.md` declares the
profile but is not a concept and carries no `x-okf-scp.id`. The profile
gives an identity only to concepts, the pages with a `type`.
