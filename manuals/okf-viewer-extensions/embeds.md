---
type: Specification
title: Embeds
description: "An embed is a link with the title embed that stands alone in its paragraph. The OKF Viewer sets the text of the concept it leads to in its place, and every other reader shows the link."
tags: [extensions, embeds, transclusion, links]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:20:00Z" }
x-okf-scp:
  id: urn:uuid:bf5fa155-898a-4967-a2ba-e1554415f07c
  revision: 2
---

# What an embed is

An **embed** takes the text of another concept into a page. The text is
written once, on its own page, and shown wherever a page embeds it. A
safety message is the main case. It is written as a
[hazard](hazards.md) and stands as a box at each step it warns about.

Embeds are no type of concept. They are a convention for a link, and the
bundle stays plain OKF.

# Writing an embed

An embed is a link of OKF whose title is `embed` and which stands alone
in its paragraph.

```markdown
Let the machine cool down before you open the flap.

[Hot surface](../safety/hazards/hot-surface.md "embed")

1. Empty the drip tray.

   [Weekly care](cleaning.md#weekly "embed")
```

* The title is compared without regard to case. A reference-style link
  whose definition has the title is an embed too.
* The paragraph MAY stand in a list item, as in the example. The text is
  then set in below that step.
* The target MUST be a concept of the same bundle. An `index.md`, a
  `log.md`, an asset and an address outside the bundle are never
  embedded.
* With a fragment the embed takes only the section under the heading
  with that ID, the heading included. Without one it takes the whole
  body.
* The text of the link SHOULD be the title of the target, since a reader
  without embeds shows it as the link.

Any reader that does not know embeds shows an ordinary link with the
tooltip "embed". Nothing in the bundle is lost.

# What the viewer shows

The reading view has two states, chosen with the switch "Embeds" above
the text. A page without embeds has no such switch.

| State | What the page shows |
| --- | --- |
| Resolved | the text of the target in the place of the link |
| Source | the link as it is written |

"Resolved" is the state until a reader chooses. The viewer keeps the
choice for that reader.

* The text stands in a frame. Its first line names the concept it comes
  from as a link, with the lifecycle and trust tier of that concept, its
  revision in a bundle with the profile, and the number of its open
  comments.
* An embedded hazard stands as its box, with its signal word and
  images. The same hazard is then not shown again above the text. This
  also holds for an embed whose target does not exist, when the page is
  joined with a hazard whose file has the name the embed gives.
* An embedded section of a hazard has no box, so that hazard stays above
  the text.
* A hazard of the target stands before the embedded text, unless the page
  shows it already. Of an embedded section a hazard is left out that the
  target embeds in another section.
* The title of the target is left out. Its headings move below the
  heading under which the embed stands.
* Links and images inside the text resolve from the file of the target.

# Limits

The viewer resolves an embed when it shows the page. It never changes a
bundle and never copies text into its index.

* An embed inside an embedded text is resolved too, at most three levels
  deep. A deeper one stays a link.
* A page is never set in into itself, at any depth. Where a circle would
  close, the embed stays a link.
* The same concept MAY be embedded several times on one page.

# What belongs to the target

Everything that hangs on a text stays with the concept it was written
on.

* A comment is written on the page of the target. The frame links there
  and says how many comments are open.
* The findings of the target are reported for the target. The findings
  of an embed are reported for the page that holds the link.
* The search finds the text on the page of the target only.
* The page of the target lists the pages that embed it under "Linked
  from", in the group "Embed it".
* An embed is a link too. So an embedded hazard belongs to the page, as
  the page on [hazards](hazards.md) describes for links.

# Together with the OKF Structured Concept Profile

An embed is taken as written. The viewer sets in the file the link
leads to and never another copy of the concept.

* The author links the copy in the language of the page. An embed that
  leads to another language, although the bundle holds the copy in the
  language of the page, gets the finding `scp-embed-language`.
* A bundle holds one file per concept and language, so the embed shows
  the revision that file has.
* The target is a path. A URN is no link that OKF resolves.

# Agents

The tool `read_page` of the MCP endpoint lists under `embeds` the pages
a page takes in. Its `text` stays the file as written. Called with
`resolved: true`, it also gives the body with the texts set in, each
between two comments that name the file it comes from.

```markdown
<!-- embed: safety/hazards/hot-surface.md -->

The plate stays hot for ten minutes.

<!-- /embed: safety/hazards/hot-surface.md -->
```

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `embed-inline` | warning | a link with the title `embed` does not stand alone in its paragraph |
| `embed-target` | warning | an embed leads to something that is no concept of the bundle |
| `embed-section` | warning | an embed names a section its target does not have |
| `embed-cycle` | warning | following the embeds of a page leads back to it |
| `embed-depth` | warning | an embed begins a chain of more than three embeds |
| `scp-embed-language` | warning | an embed leads to a copy in another language than its page, though the bundle holds one in that language |

In each case the embed stays the link it is. An embed whose target does
not exist is a broken link and gets `link-broken`, as every link does,
also where a hazard of the page stands in its place.
