---
type: Guide
title: Examples
description: Front matter of a bundle and of pages that use the profile, with a move, a revision and a translation.
tags: [profile, examples]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:40:00Z" }
x-okf-scp:
  id: urn:uuid:5a2f9c83-0e47-4b1d-8f6a-c39d1e7b2054
  revision: 5
---

# A bundle that uses the profile

The root `index.md` of a handbook of a plant, written in English:

```yaml
---
okf_version: "0.3"
title: Plant handbook
description: Pumps, valves and limits of the plant.
license: CC-BY-4.0
x-okf-scp:
  profile: "0.1"
  lang: en
---
```

A concept in it, `pumps/p101.md`:

```yaml
---
type: Equipment
title: Pump P101
description: Centrifugal pump of the cooling circuit.
x-okf-scp:
  id: urn:uuid:0b6e3f2a-9c41-4d7e-8a05-f13c6d92b7e8
  revision: 3
---
```

Its language is English, from the root.

# The page moves

The folder `pumps/` is renamed to `equipment/pumps/`. The file is now
`equipment/pumps/p101.md`; the front matter stays as it is. A reader
that knows the profile still finds the comments on the concept by its id; a
reader that does not finds the page under its new path, as always.

# The meaning changes

The pressure limit of the pump goes from 5 to 6 bar. The author changes
the text and raises the revision:

```yaml
x-okf-scp:
  id: urn:uuid:0b6e3f2a-9c41-4d7e-8a05-f13c6d92b7e8
  revision: 3
```

and may write in `log.md`: "Pump P101, revision 4: the limit is now
6 bar". A comment written on revision 3 is shown with "written on
revision 3".

# A translation

The German page `de/pumps/p101.md` in the same bundle (its body in
German, left out here):

```yaml
---
type: Equipment
title: P101
x-okf-scp:
  id: urn:uuid:0b6e3f2a-9c41-4d7e-8a05-f13c6d92b7e8
  revision: 3
  lang: de
---
```

It has the same concept id and the language `de`, so it is the German
translation of the pump. Its revision is 3 while the English page is
at 4: the reader shows it as outdated and links the English page, until
someone brings it up to date and sets revision 4.

# A translation as a parallel bundle

The German version may also be a bundle of its own, with
`lang: de` under `x-okf-scp` at its root. Its page on the pump carries the same
concept id `urn:uuid:0b6e3f2a-9c41-4d7e-8a05-f13c6d92b7e8`, so a reader
that reads both bundles relates it to the English page as before. No
other key is needed: the URN names the concept in every bundle.

# A split

The page on the pump is split into "Pump P101" and "Motor M101". The
motor becomes a new concept with a new UUID, the pump keeps its id and
gets revision 5, because its meaning changed.
No id is lost and none is used twice.
