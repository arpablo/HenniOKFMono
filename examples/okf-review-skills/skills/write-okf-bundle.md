---
type: OKF-Skill
title: Write or extend an OKF bundle
description: Use when someone wants to create a bundle in the Open Knowledge Format (OKF), turn notes, documents or a folder of Markdown into one, or add and change pages of an existing bundle. Writes the pages with front matter, links, index and log, and checks the result.
tags: [skill, okf, authoring, writing]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:45:00Z" }
x-okf-scp:
  id: urn:uuid:d6faa18d-9ad4-4927-84a6-0097dd7e70d2
  revision: 1
  relations:
    requires:
      - ../reference/page-forms.md
      - ../reference/okf-checklist.md
---

# Write or extend an OKF bundle

You write pages in the Open Knowledge Format, version 0.3. A bundle is a
folder of Markdown pages with YAML front matter. People read it, and
agents search it page by page. The standard at https://okf.md decides.
[The forms of a page](../reference/page-forms.md) gives every file to
copy from. Read it before you write the first file.

## Rules

* Write only what your sources say. Where they leave a gap, name it to
  the user and leave it out of the page. Where they contradict each
  other, name both.
* Never write `verified`. Only a check that took place may stand there,
  and a person or a process adds it.
* Never write or change the computation of an `Attested Computation`.
* In an existing bundle, follow its ways: its language, types, tags,
  folder names and form of links. Keep every key you do not know, and
  change only what the task asks for.
* Never put a password, a key or a token on a page.

## 1. Know the task

Find out three things, from the request and the files first. Ask only
for what you cannot find there.

* Where the bundle is or should be, and whether it exists already. The
  root is the folder whose `index.md` has front matter.
* What the pages are made from.
* Who reads them, and in which language.

In an existing bundle, read the root `index.md`, the `index.md` of the
folder concerned and two pages of the kind you are going to write.

## 2. Plan the pages

One page holds one subject that someone would look up or link by itself.
A long document becomes several pages. A sentence that several pages need
stands on one page, and the others link it.

* Name files by their subject, in lowercase with hyphens, such as
  `daily-cleaning.md`. `index.md` and `log.md` are reserved.
* Make a folder when several pages belong together. A small bundle needs
  none.
* Choose few types and use each for one kind of page, such as
  `Procedure`, `Reference`, `Decision`. Any word is allowed as a type.
* Look for a page on the subject before you add one. Extend it when it is
  there.

For a new bundle of more than about ten pages, show the user the list of
files with one line each before you write them.

## 3. Write the pages

Take the form of a concept from
[the forms](../reference/page-forms.md).

* `description` says in one or two sentences what the page answers. It
  stands in search results and in the index, so it has to be clear
  without the page.
* `generated` names you as `<producer>/<version>` and the time of now in
  UTC. Take the time from the clock, such as with
  `date -u +%Y-%m-%dT%H:%M:%SZ`.
* `sources` names what the page was made from, when it can be named by an
  address or a path inside the bundle. A footnote with the `id` of a
  source marks the statement it supports. A file outside the bundle, such
  as the notes you were given, is no such path. Name it in the entry of
  `log.md`.
* Link other pages where the reader needs them, with a relative path to
  the `.md` file. A link to a page that is still to be written is allowed.
* Put images inside the bundle and describe each in its alternative text.

When you change a page, set `generated` anew. Leave an entry of
`verified` as it is. It then counts as older than the text, which is
right, since nobody has checked your change.

## 4. Index and log

* Every folder with pages has an `index.md`, and every page has its line
  there with its description. Only the `index.md` of the root has front
  matter.
* When the bundle has a `log.md`, add an entry under the date of today,
  newest date first. A new bundle gets one.

## 5. When the bundle uses more than OKF

* **The Structured Concept Profile.** Only when the root `index.md` has
  `x-okf-scp` with `profile`. A new page then gets an `id`, a fresh UUID,
  and `revision: 1`. Raise the revision of a page when its meaning
  changes. Never change an id and never make one up. A new bundle gets
  the profile only when the user asks for it.
* **Hazards.** A safety message is a page of the type `OKF-Hazard`, linked
  by the pages it belongs to.
* **Maps, skills and plugins** have a type of their own. Their forms are
  on the same page.

## 6. Check your work

When you have a copy of the source code of the OKF Viewer with its
packages installed, run this in its root.

```bash
npm run check-bundle -- <path to the bundle> --fail-on info
```

Without it, go through the
[checklist of OKF 0.3](../reference/okf-checklist.md) for the files you
wrote. Correct every finding that comes from your work. A `link-broken`
for a page still to be written may stay. A finding that was there before
stays too, and you name it.

## 7. Report

Say which files you wrote or changed, what your sources left open and
which findings remain. Say that nobody has verified the pages yet.
