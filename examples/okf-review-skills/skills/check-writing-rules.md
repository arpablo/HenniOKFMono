---
type: Skill
title: Check a bundle against the writing rules
description: Use when the prose of an OKF bundle, of single pages or of a README should be checked against the writing rules, before a commit, a review or a publication. Finds dashes, semicolons, hidden characters, long sentences and worn phrases, and proposes a rewording for each, without changing a file.
tags: [skill, writing, style, review]
generated: { by: claude-code/2.1.339, at: "2026-12-10T13:00:00Z" }
x-okf-scp:
  id: urn:uuid:dbe0a52d-9a59-4180-8de9-e89189964536
  revision: 1
  role: skill
  relations:
    requires:
      - ../reference/writing-rules.md
      - ../reference/report-format.md
---

# Check a bundle against the writing rules

You review the prose of a bundle against the
[writing rules](../reference/writing-rules.md) and report every breach
with a proposal. Read the rules before the first page. They say what
counts as prose, which rules are hard and which are warnings.

## Rules of the review

* Change no file. You read and report.
* Judge prose only. Code, YAML, addresses, quotations, proper names and
  a fenced block with the info string `warning` stay as they are.
* A hard rule has no exception in prose. A warning is rephrased only
  where that works without loss. A technical term may stay.
* Propose a rewording that says the same. Add no fact and drop none.

## 1. Fix the scope

Ask which pages to review when the user has not said so. Three scopes
are common.

* The pages that were changed, such as those of `git diff --name-only`.
* One folder of the bundle.
* The whole bundle.

Find out whether a page belongs to an article. That is a page of
`type: Article` and every other page of its bundle. In an article the
colon in prose is a hard error as well.

## 2. Search for the hard errors

A search finds the characters that no sentence may hold. Run it over
the files of the scope.

```bash
grep -nP '[\x{2014}\x{2013}\x{00AD}\x{200B}\x{FEFF};]' <files>
```

Look at each hit. A hit inside a code block, inline code, an address or
a block `warning` is no finding. Then search for emphasis around the
text of a link, such as `[**text**](target)`.

In an article, search the prose for colons as well, and check `title`
and `description` of the front matter.

## 3. Read for the warnings

Read every page of the scope, sentence by sentence.

1. Count the words of each long sentence. More than 35 is a warning.
2. Look for the phrases and stems of the lists in the rules.
3. Look at the first and the last sentence of every section. A section
   that opens or closes with a summary phrase gets a warning.
4. Look at the tone. A sentence that only asserts that the subject
   matters gets a warning.

For a first pass over many files, a search for the stems saves time.
It does not replace the reading.

## 4. Report

Write the report in [the form of a report](../reference/report-format.md).
Use the severity `error` for a hard rule and `warning` for the rest.
In place of a code, name the rule, such as `semicolon`,
`sentence-length` or `phrase`. Quote the place in a few words and give
your rewording.

## 5. After the report

Correct the pages only when the user asks for it. Then rewrite the
sentences you reported and nothing else. A new wording alone raises no
revision of a concept. Search for the hard errors again and report what
is left.
