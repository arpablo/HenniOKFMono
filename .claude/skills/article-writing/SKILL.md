---
name: article-writing
description: Use when writing or revising an article or another page of the bundle manuals/introducing-okf-viewer, the articles in the style of Medium that tell how the OKF Viewer came about.
---

# Writing an article of introducing-okf-viewer

The articles are English, written in the first person of the author, in
the tone of an article on Medium: a concrete opening, short paragraphs,
plain words, the reader addressed directly. The documentation bundle
`okf-viewer-documentation` uses the same tone in the second person.
Read `context/writing-rules.md` before the first sentence (decision 64).
It is binding. This skill only sums it up and adds the shape of the
bundle.

## Hard rules (errors)

- **No colons** in the prose of an article, in `title` and `description`
  included. Rephrase, use a full stop, or "such as" before a list. A
  colon inside code, YAML, a URN or an address stays.
- No em dash or en dash, no semicolon, no invisible characters.
- No emphasis around the text of a link.
- Invent nothing. Check every statement about the viewer against the
  code, about OKF against https://okf.md, about the profile against the
  bundle `manuals/okf-structured-concept-profile`. Statements about the
  author's own history come from the author. When sources
  contradict each other, name both.

## Warnings

- Sentences of at most 35 words.
- None of the phrases and stems listed in `writing-rules.md` (crucial,
  seamless, delve, "it is worth noting", "when it comes to" and the rest).
- No artificial conclusion, no outlook. A section ends when its thought
  has been said. The one exception is the last section of an article,
  "Thank you for reading", a few plain sentences that thank the reader
  for their time and turn to them (decision 102). In the series of seven
  it ends by teasing the next part, and part 7 looks ahead at the ideas
  of the author (decision 103).
- Plain and concrete. Show why something matters, do not assert it.

## The shape of an article page

```yaml
---
type: Article
title: "A short title without a colon"
description: "One or two sentences on what it is about, without a colon."
tags: [okf, ...]
generated: { by: claude-code/<version>, at: "<ISO time, UTC>" }
---
```

- The first line of the body is the cover image,
  `![What it shows](images/photo-<topic>.jpg)`. Photos are generated
  images. Screenshots show the real viewer with the example bundles and
  invented accounts.
- Open with a concrete situation or question, then say in a few
  sentences what the article explains.
- Sections are headings of level one (`# Heading`), as in
  `from-obsidian-to-a-viewer.md` and `agents-and-search.md`.
- Link a term to the glossary where it first appears
  (`glossary.md#anchor`) and a feature to its page in `details/`.
- Example URNs in the text are readable, such as
  `urn:example:espresso:making-espresso`, with a word that `urn:uuid:` is
  the recommended form in practice.
- A section "What is open" names honestly what is missing (`AGENTS.md`,
  "Open points").

## What changes along

- The `index.md` of the bundle: the line `* [Title](file.md) - Description`
  under "Pages" and, for a new article, a paragraph in its introduction.
- A new term gets its section in `glossary.md`.
- `log.md`: an entry under the date, `* **Create**:` or `* **Update**:`
  with a link and what changed. A new title adds "(was ...)".
- `generated.at` of every changed page.

## Checking before a commit

```bash
grep -nP '[\x{2014}\x{2013}\x{00AD}\x{200B}\x{FEFF};]' manuals/introducing-okf-viewer/<file>.md
grep -n ':' manuals/introducing-okf-viewer/<file>.md
```

Go through every colon of the second search outside code, YAML, URNs and
links. Sentence length and phrases are checked by reading. Then
`npx vitest run tests/manuals.test.ts`, which reads `manuals/`, and
`npm run check`.

## Finishing

Commit on the working branch and add only the changed files by name.
`main` only after the user's go. For a publication on Medium the user
needs the text without front matter and with the images apart: offer it,
do not produce it unasked.
