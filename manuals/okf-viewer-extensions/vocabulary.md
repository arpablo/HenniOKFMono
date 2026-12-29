---
type: Specification
title: Definitions of types and tags
description: "A concept of the type OKF-Typedef says what a type means, one of the type OKF-Tagdef what a tag means. The key x-okf-aliases lists the other names, and one bundle can define for a whole library."
tags: [extensions, vocabulary, types, tags, aliases]
generated: { by: claude-code/2.1.358, at: "2026-12-29T15:00:00Z" }
x-okf-scp:
  id: urn:uuid:7d639555-0525-4e82-8e57-747cdaf7b704
  revision: 1
---

# What a definition is

OKF leaves the names of types and tags to the author. So one bundle writes
Playbook where another writes Procedure, and nothing says that both mean the
same. A **definition** is a page that says what a type or a tag means and
which other names it has.

```yaml
---
type: OKF-Typedef
title: Procedure
description: A sequence of steps that leads to a defined result.
x-okf-aliases: [Playbook, Runbook]
---

Use it for a page the reader works through from the first step to the last.
```

| Part | Required | Meaning |
| --- | --- | --- |
| `type` | yes | `OKF-Typedef` for a type, `OKF-Tagdef` for a tag |
| `title` | yes | the name of the type or the tag |
| `description` | no | what it means, in one sentence. An author SHOULD write it |
| `x-okf-aliases` | no | the other names, a list of texts or a single text |
| body | no | the long text, such as when to use the name and when to use another |

* Types and tags are kept apart. A bundle MAY define the type Recipe and
  the tag recipe.
* A reader compares names without regard to case, and takes several
  spaces for one.
* A page without a `title` is named after its file, as OKF says.
* A definition is an ordinary concept. It has trust fields, it can be
  linked, and it stands in the search.

# What an alias does

An alias stands for the name. A reader that knows definitions takes pages
under an alias and pages under the name together, in lists, counts, filters
and the search. It MUST NOT change what a page says. On its own page the
type and the tags stay as the author wrote them.

An alias says that two names mean the same. It MUST NOT be used for a
narrower name. Espresso is no alias of coffee.

# Where a definition counts

A definition counts in its own bundle. The reader of a library MAY also let
the user choose one bundle as the **shared vocabulary**. Its definitions
then count in every bundle of the library, except in those the user leaves
out.

When several definitions know a name, the first of these counts.

1. A definition of the shared vocabulary with this name.
2. A definition of the shared vocabulary with this alias.
3. A definition of the bundle itself with this name.
4. A definition of the bundle itself with this alias. When its own name is
   known to the shared vocabulary, that definition counts.

A definition in a bundle a person may not see counts for nothing for that
person, neither its text nor its aliases.

# What the viewer does

* A click on a type or a tag shows its pages as before. Above them stand
  the description, the other names and the long text, which folds.
* The clouds of types and tags show each name once. The description shows
  when the pointer rests on it, also on the type and the tags of a page.
* The filters of the search take a name and its aliases together. A search
  for a word that is a name or an alias of a tag in the shared vocabulary
  finds the pages with that tag.
* Over MCP an agent can ask by an alias. The overview of a bundle gives
  the meaning of its types and tags.
* The page **Vocabulary** in the settings holds the shared vocabulary and
  lists what is left to unify.

# Findings

| Code | Severity | When |
| --- | --- | --- |
| `vocabulary-aliases` | warning | `x-okf-aliases` is no list of names |
| `vocabulary-duplicate` | warning | two definitions of the same kind in a bundle have the same name or alias |

A name that two bundles define differently is no finding, since each bundle
is right for itself. The settings of the viewer list it.
