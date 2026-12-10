---
type: Reference
title: Writing rules
description: The rules for the prose of a bundle. The hard form rules, the tone, and the lists of lengths, phrases and stems to check a text against.
tags: [reference, writing, style]
generated: { by: claude-code/2.1.339, at: "2026-12-10T13:00:00Z" }
x-okf-scp:
  id: urn:uuid:5296b473-4bfb-4266-9e0b-9e8436c4f112
  revision: 1
---

# Writing rules

Rules for the prose of a bundle. Read them before you write the first
sentence of a page, and go through your sentences with them before you
hand a page over.

## Scope

The rules apply to text that is written new or rewritten.

On a page these are prose:

* the paragraphs, list items, block quotes, table cells and footnotes of
  the Markdown body,
* of the front matter only `title` and `description`. Every other key
  is data and is not a matter of language.

These are not prose, and no rule here changes them:

* a fenced block with the info string `warning`, a safety message. Its
  text stays as it stands, also when it breaks a rule,
* every other fenced code block, inline code, link targets and
  addresses, YAML and URNs in examples,
* quotations, proper names, identifiers and the terms of a bundle.

Existing text that a task does not concern stays as it is, even when it
breaks a rule. When the task asks for a revision of the language, the
rules apply to the whole text of the page.

## Language

Write in the language of the bundle. Use the spelling the bundle uses
and do not switch between British and American forms on a page.

## Hard form rules

* Use neither the em dash nor the en dash. Rephrase the sentence or use
  a comma or a full stop instead.
* Use no semicolons.
* In an article use no colons in prose, in `title` and `description`
  included. An article is a page of `type: Article` and every other
  page of its bundle. Rephrase the sentence, use a full stop, or "such
  as" before a list. A colon inside code, YAML, a URN or an address
  stays.
* Write no invisible separators or zero-width characters, such as the
  soft hyphen, the zero-width space and the byte order mark.
* Put no emphasis around the text of a Markdown link.
* Invent no facts, evidence, quotations or attributions.
* Do not smooth disagreement between sources into an apparent
  consensus. When two places contradict each other, name both.

## Tone

Write plainly, concretely and without showcase prose. Do not assert that
a subject matters. Show it through the subject itself. A section ends
when its thought has been said. Leave out artificial conclusions and
outlooks.

## Lists to check against

Errors, which stand in no sentence:

* the em dash, the en dash, the soft hyphen and the zero-width
  characters,
* the semicolon, and in an article the colon in prose,
* emphasis in the text of a link.

Warnings, which are rephrased where that works without loss. A phrase
that stays because it is a technical term or a quotation is fine.

* **Sentence length:** at most 35 words.
* **Phrases to avoid:** it is important to note, it's important to note,
  it is worth noting, it's worth noting, worth mentioning, in today's
  world, in the digital age, at the end of the day, not only, but also,
  plays a crucial role, plays a vital role, plays a pivotal role, a
  testament to, stands as a testament, serves as a reminder, rich
  tapestry, dynamic landscape, ever-evolving, navigate the complexities,
  shed light on, sheds light on, observers say, experts argue, needless
  to say, in the realm of, when it comes to.
* **Stems to avoid:** crucial, pivotal, seamless, vibrant, intricat,
  multifaceted, groundbreaking, transformative, unparalleled, meticulous,
  tapestr, showcas, underscor, delv, bustling, profound, holistic.
* **Phrases that open or close no section:** in conclusion, in summary,
  to sum up, to summarize, all in all, ultimately, looking ahead, this
  topic is complex.

The lists are English. For a bundle in another language, keep the hard
rules and the sentence length, and ask the user for the phrases to
avoid.

## Checking

Go through your sentences with these rules while you write. A search
finds the hard errors in a file, for example:

```bash
grep -nP '[\x{2014}\x{2013}\x{00AD}\x{200B}\x{FEFF};]' <file>
```

A search measures only what can be measured. Whether a sentence is plain
or a conclusion artificial stands in no list.
