---
type: Article
title: "Why Are We Still Copying and Pasting Knowledge?"
description: "One steam warning in an espresso machine manual taught me where to share text and where to keep it separate."
status: draft
tags: [okf, documentation, reuse, ai]
generated: { by: codex/gpt-6, at: "2026-12-12T06:28:18Z" }
---

![A steel espresso machine with a walnut handle](images/photo-espresso-machine.jpg)

Imagine you write manuals for ten espresso machines. Each manual carries the same warning about hot steam. You publish in five languages.

One morning an engineer asks you to change a sentence.

How many places do you have to find before you can tell the engineer you are done?

I used to think about that question from the writer's side. Then I pictured myself standing at the machine with a jug of cold milk. The warning could be perfectly up to date on page three. I have the manual open at page 27.

I wanted to put the warning exactly where I needed it and still give the editor a single sentence to maintain.

# Write it once, read it at the right moment

I use a fictional espresso machine called the Fina S1 to try out ideas in the OKF Viewer. Open its instructions for frothing milk and look just below the list of things you need.

![The warning about scalding appears inside the instructions for frothing milk](images/ext-embed-resolved.png)

The warning has a page of its own. In the file for frothing milk, the writer puts a link on a line by itself and gives it the label “embed”. The viewer displays the linked text at that spot.

I like being able to turn [embeds](details/embeds.md) off. The box turns back into a link. I can follow it to the place where a correction belongs.

If three procedures in that manual use the warning, a correction to the source reaches all three when the viewer reads the updated files.

What about my fifty manuals? There is a catch. Today the viewer can insert text this way only within one [bundle](glossary.md#bundle), a collection of pages kept together. Separate manuals and translations still need coordination.

That limitation led me to a question I should have asked the engineer in the first place.

# Where does this warning belong?

Say the engineer has changed the wording because one model now releases steam in a different place. Applying the change everywhere could make nine manuals worse.

I need a list of the procedures that use the warning. Then the engineer and I can go through the list and decide where the new wording belongs.

![The viewer lists safety messages and the pages that refer to them](images/ext-hazards-list.png)

In the viewer I give a [safety message](details/hazards.md) its own title and level. That lets me open a list of warnings and see the pages linked to each one. An AI assistant can also retrieve the safety messages associated with a procedure.

There is a useful question to ask at review time. Which page did we expect to see on that list that is missing?

# The same pages in a different order

Now imagine two people in the café. One has just unpacked the machine. The other has made coffee on it for six months and wants to find the cleaning instructions before closing.

I could write a quick start guide and copy the setup steps into it. Then I would have two places to remember when the setup instructions change.

Instead I make a reading list called “Your first espresso”. It points to the existing pages in the order a new owner needs them.

![The first use page with Your first espresso selected in the contents](images/ext-contents-by-map.png)

The viewer calls this a [map](details/maps.md). Choose it and the Next button follows that route. A regular user can switch back to the full contents. The writer maintains one set of steps.

# The copy I nearly overlooked

There is another place where instructions can drift. Think of a team that asks an AI assistant to review every manual before publication.

A human editor has a checklist. A developer copies the checklist into the instructions for the assistant. Six months later the editor adds a check for missing translations.

Who remembers the developer's copy?

In my project, a set of instructions for an agent can live beside the manual as a page. An editor can find it, comment on it and see who checked it. The viewer can package those [instructions](details/skills-and-plugins.md) for Claude Code or Codex.

That still leaves a delivery step. A team needs to update the installed copy before the agent uses the new instruction. I would include the version actually used in the review record.

# What is open

I want to know when two manuals contain copies of the same warning, even after someone renames a file. A [lasting ID](details/concept-profile.md) helps me find those copies and compare their revisions. It leaves the decision about which models need a change with the people who know the machines.

If you have ten minutes, take one sentence from a document you maintain. Search for it in your help centre, your training material and the instructions you give your AI assistant.

Pick two matches. If an engineer changed one tomorrow, would you always want the other to change too?

That is the test I would use before sharing the text.
