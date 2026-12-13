---
type: Article
title: "We Changed One Word in the Manual. Do We Need a New Revision?"
description: "How a repair can leave two owners of the same espresso machine with different care instructions, both current."
status: draft
tags: [okf, revision, documentation, lifecycle, translation]
generated: { by: codex/gpt-6, at: "2026-12-12T06:30:06Z" }
---

![Two espresso machines with matching numbered tags](images/photo-two-machines.jpg)

Two coffee shops buy the same espresso machine on the same day. A year later, one needs a repair. The technician replaces a worn milk valve with the part the supplier now ships.

On Monday morning, both owners ask the same question.

**Can I put the valve in the dishwasher?**

For one owner the answer is yes. For the other it is no. Both have the latest edition of the manual.

I made up the repair and the parts for this story. The two machines in my example manuals, the Fina S1 and S2, are fictional too. I use them to explore a question that comes up whenever people have to stand behind what they publish.

What exactly are we promising when we call a document current?

# Before the first cup

Imagine I write the care instructions for valve A. My first draft says “The valve is dishwasher safe.” An editor suggests “You can wash the valve in the dishwasher.”

I accept the edit. We might go through a dozen drafts before an engineer checks the wording against the test report. Our team approves the exact text on Friday. The manual goes online on Monday.

Those three days matter. On Saturday, I spot a mistake. Am I still free to edit the file?

In our example, the team freezes a document at approval. I have to open a new working revision, even though no customer has seen the first one. If the error matters, we stop Monday’s release.

Another team might freeze the text at publication. I would ask about that rule before choosing how to number anything.

# One word after publication

Suppose Monday's release goes ahead. A month later, support asks me to change “wash” to “clean” so the instructions use the same word as the maintenance menu.

The engineer confirms that the two sentences mean the same thing. Our publishing rules still require a new document revision. The engineer signed off on a particular sentence. I want to be able to produce that sentence a year from now.

I keep the approved original, make the edit in a new draft and send the change for review. Until we publish the replacement, customers still see the first edition.

Now try changing “can” to “cannot”.

The edit is almost as small. This time a café owner who followed yesterday's advice needs to hear from us.

# Two numbers on my desk

While working on the OKF Viewer, I wrote a draft called the [OKF Structured Concept Profile](glossary.md#okf-structured-concept-profile). It gives a piece of knowledge a lasting identity and a number for changes in meaning.

I would keep two numbers in a team that controls releases. The **document revision** identifies the exact edition the team approved. The **concept revision** tells me whether the advice changed.

Imagine the supplier runs longer tests and finds that repeated dishwasher cycles damage the seal on valve A. The finding applies to every valve A already sold. The team issues new instructions and contacts owners.

| What we publish for valve A | Document revision | Concept revision |
| --- | --- | --- |
| You can wash the valve in the dishwasher. | 1 | 1 |
| You can clean the valve in the dishwasher. | 2 | 1 |
| Clean the valve by hand only. | 3 | 2 |

Here is the entry I would keep with that last change.

> **4 June.** The lab found seal damage after repeated dishwasher cycles. The change covers all valve A units already in service. The engineering lead approved document revision 3 today.
>
> **5 June.** We published the new instructions, withdrew document revision 2 from the help centre and sent a notice to registered owners. The service team still has to contact cafés that bought through dealers.

On 6 June the document is current. The work of reaching the people who use it is still open.

The middle row earns its place when a customer asks which wording came in the box. The last row matters when support asks who needs to change their routine.

The profile's [revision](glossary.md#revision) records the right column. I would keep the middle column, the signed copies and the release dates in the team's publishing records. The viewer has no built-in approval workflow for this example.

# What if the law changes?

Suppose a new rule in one market requires the manufacturer's postal address on the cover. The team issues a new edition for that market. The advice about washing the valve still means exactly what it meant yesterday.

Now suppose the rule requires cafés to record each cleaning. Someone has to do something new. I would revise the procedure for that market and record when the duty takes effect.

The reason for a change belongs in the change log. A number alone will never tell a translator whether the change came from a lab test, a legal requirement or a call from support.

# The part that came back from the workshop

Back to the two cafés. The replacement valve B does the same job as A. Its new seal tolerates dishwasher cycles. The supplier approves both methods for B.

Should I publish revision 3 of the advice for valve A and allow the dishwasher again?

That would send the wrong instructions to every owner who still has A.

I give the care instructions for B their own [concept ID](glossary.md#concept-id) and start them at revision 1. I mark them as a variant of the instructions for A. Both sets of instructions are current.

| Which valve is fitted today? | Current advice | Concept revision |
| --- | --- | --- |
| A, the original | Hand wash only | 2 |
| B, the replacement | Hand wash or dishwasher | 1 |

**The newer part has the lower revision number.**

A serial number might tell me which valve left the factory. After a repair, I need the service record or a reliable way to identify the installed part. A link between two procedures cannot tell me what is inside a particular machine.

An AI assistant with access to both pages should ask which valve is fitted before it picks an answer.

# The translation that missed the change

Suppose the German instructions for A have reached concept revision 2. The English translation still says the dishwasher is fine.

Both pages share an ID. The difference in revision numbers tells me which translation needs attention. I would flag the old advice immediately and give support a checked interim answer while the translation goes through review.

When the English translation catches up, it gets concept revision 2 as well. Its own approval date and document revision can differ from the German edition.

![The viewer shows the revision, a translation and a related procedure for the fictional Fina machines](images/ext-concept-panel.png)

The screenshot shows a real example from the viewer. The two Fina models have different descaling procedures. In the [page panel](details/concept-profile.md) I can see the other model's procedure alongside a translation of the one I am reading.

# Years after the last sale

The factory stops shipping valve A. The cafés keep using it.

I would keep the instructions for A available while owners still need them. When support ends, I would mark that date and preserve the final approved edition. A link to B only helps an owner who actually had the repair.

If someone asks about an incident last March, today's page answers the wrong question. I need the part fitted in March, the edition in force that day and the evidence behind its approval.

# What is open

The profile is a draft. It helps the viewer recognise a page after a move and compare translations. A comment in the viewer still lacks the revision the reader saw when writing it.

That leaves me with a small test for any system I use to publish a manual. Can I open a complaint from last year and read the exact sentence the customer was looking at?
