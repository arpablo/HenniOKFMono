---
type: Guide
title: Examples
description: Front matter of a bundle and of pages that use the profile, with a move, a revision and a translation.
tags: [profile, examples]
generated: { by: claude-code/2.1.339, at: "2026-12-08T17:10:00Z" }
x-scp-id: examples
x-scp-revision: 2
---

# A bundle that uses the profile

The root `index.md` of a handbook of a plant, written in English:

```yaml
---
okf_version: "0.3"
title: Plant handbook
description: Pumps, valves and limits of the plant.
license: CC-BY-4.0
x-scp-profile: "0.1"
x-scp-lang: en
---
```

A concept in it, `pumps/p101.md`:

```yaml
---
type: Equipment
title: Pump P101
description: Centrifugal pump of the cooling circuit.
x-scp-id: pump-p101
x-scp-revision: 3
---
```

Its language is English, from the root.

# The page moves

The folder `pumps/` is renamed to `equipment/pumps/`. The file is now
`equipment/pumps/p101.md`; the front matter stays as it is. A reader
that knows the profile still finds the comments on `pump-p101`; a
reader that does not finds the page under its new path, as always.

# The meaning changes

The pressure limit of the pump goes from 5 to 6 bar. The author changes
the text and raises the revision:

```yaml
x-scp-id: pump-p101
x-scp-revision: 4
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
x-scp-id: pump-p101
x-scp-revision: 3
x-scp-lang: de
---
```

It has the same concept id and the language `de`, so it is the German
translation of `pump-p101`. Its revision is 3 while the English page is
at 4: the reader shows it as outdated and links the English page, until
someone brings it up to date and sets revision 4.

# A translation as a parallel bundle

The German version may also be a bundle of its own. Its root
`index.md` carries the bundle id of the English one:

```yaml
---
okf_version: "0.3"
title: Plant handbook (de)
x-scp-profile: "0.1"
x-scp-lang: de
x-scp-bundle-id: plant-handbook
---
```

and its page on the pump the concept id `pump-p101`, so the reader
relates it to the English page as before. The English root then also
names `x-scp-bundle-id: plant-handbook`.

# A split

The page on the pump is split into "Pump P101" and "Motor M101". The
motor becomes a new concept with the new id `motor-m101`, the pump
keeps `pump-p101` and gets revision 5, because its meaning changed.
No id is lost and none is used twice.
