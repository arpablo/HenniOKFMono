---
type: Specification
title: Hazards
description: "A hazard is a concept of the type OKF-Hazard. It is a safety message as a page of its own, with a level in the block x-okf-hazard, and it belongs to the concepts that link or name it."
tags: [extensions, hazards, safety, warnings]
generated: { by: claude-code/2.1.358, at: "2026-12-28T10:20:00Z" }
x-okf-scp:
  id: urn:uuid:d4fbecda-e196-482d-8bb9-af086f5bbdab
  revision: 1
---

# What a hazard is

A **hazard** is a safety message as a page of its own. It says what
danger there is, what follows from it and how to avoid it. Because it is
an ordinary **concept**, it can be linked, translated, revised and
commented on, and one hazard can belong to many pages.

A warning inside the text of a page stays possible, see
[Messages in the text](#messages-in-the-text). A page of its own is the
better place when people and agents should see at a glance whether a
concept is connected with a danger.

# Marking a hazard

A concept is a hazard when its `type` is `OKF-Hazard`. Its block
`x-okf-hazard` states the level.

```yaml
---
type: OKF-Hazard
title: Risk of scalding from steam
description: If you pull the wand out of the milk while the steam is running, hot milk sprays out.
x-okf-hazard:
  level: warning
  sign: ../../images/safety-alert.svg
  symbol: ../../images/symbol-hot-surface.svg
  standard: iso_7010
---

If you pull the wand out of the milk while the steam is running, hot milk
sprays out.

- Switch the steam off before you take the jug away.
```

| Key | Required | Meaning |
| --- | --- | --- |
| `level` | yes | how grave the hazard is, one of the four levels below |
| `sign` | no | the safety alert sign, an image of the bundle |
| `symbol` | no | the symbol of the kind of hazard, an image of the bundle |
| `standard` | no | the standard the images follow, as free text, such as `iso_7010` |

* The `title` names the **kind of the hazard**. The body is the message.
  It SHOULD say what follows from the hazard and how to avoid it.
* The paths of `sign` and `symbol` resolve as OKF resolves a path, from
  the directory of the file or from the root with a leading `/`.
* A hazard needs no profile. In a bundle with the OKF Structured Concept
  Profile it has a concept id, a revision and a language like every
  concept.

# The levels

The levels are those of ANSI Z535 and ISO 3864. A reader compares them
without regard to case.

| Level | Signal word | Meaning |
| --- | --- | --- |
| `danger` | DANGER | death or serious injury will follow if the hazard is not avoided |
| `warning` | WARNING | death or serious injury can follow |
| `caution` | CAUTION | minor or moderate injury can follow |
| `notice` | NOTICE | damage to things, no injury |

An author does not write the signal word. The viewer sets it from the
level, in the language of the reader.

# Joining a hazard with a concept

A hazard belongs to the concepts it is joined with. There are two ways.

* **A link.** A concept whose body links a hazard of its bundle has that
  hazard. This works in every bundle.
* **A relation.** In a bundle with the OKF Structured Concept Profile a
  concept MAY name its hazards with the relation `has-hazard`, or the
  hazard its concepts with the inverse `hazard-of`. The target is a path
  or a concept id, so a hazard MAY lie in another bundle.

```yaml
x-okf-scp:
  id: urn:uuid:36a3a3d5-0f1b-4c53-9d5e-6f0f8f2b7a11
  relations:
    has-hazard: [../safety/hazards/risk-of-scalding-from-steam.md]
```

A hazard is **not inherited**. When a part has a hazard, the whole that
contains it does not have it by itself. An author who means the whole
names the hazard there as well.

An embed does not pass a hazard on either. The page that embeds a text
does not have its hazards, but the viewer shows them there, before the
embedded text.

A map and a hazard name hazards without having them. An `index.md` that
lists the hazards of a folder has none either.

# Messages in the text

A fenced block of the language `warning` is a safety message inside the
text of a page. It begins with lines `key: value` and an empty line, then
the message follows.

````markdown
```warning
level: caution
title: Risk of burns from hot surfaces
symbol: ../images/symbol-hot-surface.svg

The group head gets hot during operation.
```
````

The keys are `level`, `title`, `sign`, `symbol`, `standard` and
`signal`. A block whose level is none of the four shows the word of
`signal` as the author wrote it. A reader that does not know the block
shows it as a code block, so nothing is lost.

Such a block is no concept. It cannot be linked, and no relation reaches
it. It fits a note that belongs to one place of one page.

# What the viewer does

* The page of a hazard is a box with the signal word in the colour of
  its level, the sign and the symbol. A style variant chooses one of
  three forms. The subtle form shows the level as the left edge of the
  box. The forms after ISO 3864 and ANSI Z535.6 set the signal word in
  a panel on the safety colour of the level. Below it stand the pages the
  hazard belongs to.
* A page shows each of its hazards once, with the whole message. The
  title leads to the hazard. A hazard the text [embeds](embeds.md) stands
  at that place only. Every other hazard of the page stands before the
  text, the gravest level first. That includes a hazard the text only
  links, and one of which it embeds no more than a section. While the
  reader looks at the links in place of the embeds, all of them stand
  before the text.
* A hazard of an embedded page that would not show otherwise stands before
  the embedded text, once on the page.
* The bar of a bundle offers "Hazards", the list of its hazards with the
  pages of each.
* Over MCP `read_page` lists the hazards of a page with level and title,
  those of the pages it embeds under `embeds`,
  and `bundle_hazards` lists those of a bundle.
* A block `warning` in a text is shown as the same box.

The admin can switch the extension off. Then a hazard is an ordinary
page, and a block `warning` is a code block.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `hazard-level` | warning | a hazard states no level, or one that is none of the four |
| `hazard-image` | warning | `sign` or `symbol` leads to no file of the bundle |
| `hazard-block` | info | `x-okf-hazard` is no mapping, or holds a key no hazard has |

The profile adds `scp-hazard-target` (info) for a relation `has-hazard`
that names a page of another type.
