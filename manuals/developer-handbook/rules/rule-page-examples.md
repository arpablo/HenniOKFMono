---
type: Guide
title: Examples of rule pages
description: Nine rules to copy, each with a page that breaks it and the finding it gives, and what a rule page cannot say.
tags: [rules, findings, examples]
generated: { by: claude-code/2.1.358, at: "2027-01-01T17:45:00Z" }
---

Each section holds a rule to copy, a page that breaks it, and the line `check-bundle`
prints for it. The rule stands in `rules/` of a bundle named `kitchen`, under the name
the line shows. Keys that OKF does not know begin with `x-`, here `x-kitchen-`. Choose a
prefix of your own.

Your first rule, a source for every recipe, is in
[Write a rule page](write-a-rule-page.md).

# A review of every safety note

A safety note helps only when somebody has checked it. `verified` is a list in
OKF, and each entry says in `by` who looked at the page. The dot leads into the entry.

```yaml
---
type: OKF-Rule
title: Safety note nobody has checked
description: Every safety note was checked by somebody.
x-okf-rule:
  severity: error
  for:
    type: Safety Note
  require:
    - field: verified.by
---
```

A page that breaks it:

```markdown
---
type: Safety Note
title: Hot oil
---

Never pour water on burning oil.
```

```text
error   hot-oil.md  own:kitchen/rules/no-review  Every safety note was checked by somebody. (field: verified.by)
```

The rule accepts every reviewer, a person or a program. It cannot ask for a person alone.

# Only values from a list

A level is useful when everybody uses the same words. `one-of` lists them. With
`min: 0` a recipe may leave the field out. Without it, the field would be required too.

```yaml
---
type: OKF-Rule
title: Unknown level
description: The level is easy, medium or hard.
x-okf-rule:
  severity: warning
  for:
    type: Recipe
  require:
    - field: x-kitchen-level
      min: 0
      one-of: [easy, medium, hard]
---
```

A page that breaks it:

```markdown
---
type: Recipe
title: Croissants
x-kitchen-level: Difficult
---

Fold the dough three times.
```

```text
warning croissants.md  own:kitchen/rules/level  The level is easy, medium or hard. (field: x-kitchen-level, min: 0, one-of: [easy, medium, hard])
```

The spelling has to match exactly. `Easy` is another value than `easy`.

# Neither too few nor too many

One tag says little, and ten tags say nothing. `min` and `max` count the entries of a
list.

```yaml
---
type: OKF-Rule
title: Too few or too many tags
description: Every recipe has two to five tags.
x-okf-rule:
  severity: info
  for:
    type: Recipe
  require:
    - field: tags
      min: 2
      max: 5
---
```

A page that breaks it:

```markdown
---
type: Recipe
title: Lentil soup
tags: [soup]
---

Rinse the lentils first.
```

```text
info    lentil-soup.md  own:kitchen/rules/tags  Every recipe has two to five tags. (field: tags, min: 2, max: 5)
```

A single value without a list counts as one entry.

# A link to another type

A list of recipes on the page of an ingredient works only when the recipes link to it.
`links-to` asks for at least one link in the text to a page of this type.

```yaml
---
type: OKF-Rule
title: Recipe without a linked ingredient
description: Every recipe links to at least one ingredient.
x-okf-rule:
  severity: warning
  for:
    type: Recipe
  require:
    - links-to: Ingredient
---
```

A page that breaks it:

```markdown
---
type: Recipe
title: Tomato salad
---

Cut the tomatoes into slices.
```

```text
warning tomato-salad.md  own:kitchen/rules/no-ingredient  Every recipe links to at least one ingredient. (links-to: Ingredient)
```

The link has to lead to a page of the same bundle. A link such as `[tomatoes](ingredients/tomato.md)` is enough, when that page has the type `Ingredient`.

# Several conditions in one rule

Put conditions together when they have one reason and one repair. A page that breaks
several of them gets one finding, and its text names each condition that is not met.

```yaml
---
type: OKF-Rule
title: Recipe not ready for the book
description: A recipe for the book has a description, a picture credit and a link to an ingredient.
x-okf-rule:
  severity: warning
  for:
    type: Recipe
    tag: book
  require:
    - field: description
    - field: x-kitchen-photo-by
    - links-to: Ingredient
---
```

A page that breaks it:

```markdown
---
type: Recipe
title: Apple pie
description: A pie with a crust of butter.
tags: [book, baking]
---

Peel the apples.
```

```text
warning apple-pie.md  own:kitchen/rules/not-ready  A recipe for the book has a description, a picture credit and a link to an ingredient. (field: x-kitchen-photo-by; links-to: Ingredient)
```

`for` has two keys here, and both have to fit. A recipe without the tag `book` is not checked. Write separate rules when you want to filter the findings by reason.

# Only the pages of a folder

Instructions grow old. In the folder `guides` every page says when it has to be looked
at again. `folder` takes the folders below it along.

```yaml
---
type: OKF-Rule
title: Guide without a date for its review
description: Every guide says with stale_after when it has to be checked again.
x-okf-rule:
  severity: warning
  for:
    folder: guides
  require:
    - field: stale_after
---
```

A page that breaks it:

```markdown
---
type: Guide
title: Sharpen a knife
---

Hold the blade at the same angle.
```

```text
warning guides/sharpen-a-knife.md  own:kitchen/rules/no-review-date  Every guide says with stale_after when it has to be checked again. (field: stale_after)
```

The path counts from the root of the bundle. An `index.md` is no concept and is never checked.

# Every page of the bundle

Without `for` a rule is about every concept, the rule pages too. So they need what the
rule asks for, like all others.

```yaml
---
type: OKF-Rule
title: Page without an author
description: Every page says who wrote it.
x-okf-rule:
  severity: info
  require:
    - field: generated.by
---
```

A page that breaks it:

```markdown
---
type: Note
title: Opening hours
---

We cook from Tuesday to Sunday.
```

```text
info    opening-hours.md  own:kitchen/rules/no-author  Every page says who wrote it. (field: generated.by)
info    rules/no-author.md  own:kitchen/rules/no-author  Every page says who wrote it. (field: generated.by)
```

The rule finds itself when its own front matter has no `generated`. Add it there, as the second entry in the output shows.

# A field that must not be there

Nobody should publish a page with a private remark. With `min: 0` and `max: 0` a field
has to stay empty.

```yaml
---
type: OKF-Rule
title: Private remark in a page
description: No page carries a private remark.
x-okf-rule:
  severity: error
  require:
    - field: x-kitchen-private
      min: 0
      max: 0
---
```

A page that breaks it:

```markdown
---
type: Note
title: Our suppliers
x-kitchen-private: The cheese is too expensive
---

We buy our cheese at the market.
```

```text
error   our-suppliers.md  own:kitchen/rules/private  No page carries a private remark. (field: x-kitchen-private, min: 0, max: 0)
```

Write both numbers. `max: 0` alone is refused, because `min` is 1 unless you say otherwise.

# A list of things to do

A rule can also show how far a job has come. Here every recipe needs a test in the
kitchen, and the findings are the recipes that still wait for it.

```yaml
---
type: OKF-Rule
title: Recipe nobody has cooked
description: Somebody has cooked the recipe and noted the date.
x-okf-rule:
  severity: info
  for:
    type: Recipe
  require:
    - field: x-kitchen-cooked-on
---
```

A page that breaks it:

```markdown
---
type: Recipe
title: Goulash
---

Brown the onions slowly.
```

```text
info    goulash.md  own:kitchen/rules/not-cooked  Somebody has cooked the recipe and noted the date. (field: x-kitchen-cooked-on)
```

Each tested recipe makes the list shorter. `info` keeps it out of the way of real mistakes.

# What a rule page cannot say

- Something about the text or the headings of a page.
- Something about several pages together, such as two pages with the same title.
- A pattern for a value, such as an address that begins with `https`.
- One condition **or** another. All conditions of a rule have to hold.
- That each entry of a list has a certain key. `sources.title` holds as soon as one
  source has a title.

[Write a rule in code](write-a-rule-in-code.md) can check all of these.

# A bundle to look at

**Cookbook Rules** in the repository
[HenniOKFExamples](https://github.com/arpablo/HenniOKFExamples/tree/main/bundles/cookbook-rules)
holds five rules for a real cookbook of 20 recipes. Each one explains why it is there and
how to repair a page.
