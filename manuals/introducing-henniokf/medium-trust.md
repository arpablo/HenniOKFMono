---
type: Article
title: "Your AI Assistant Has Read Both Versions. Which One Should It Trust?"
description: "Why I built the OKF Viewer, an open source web app that shows people and AI assistants who checked a document and whether it changed afterwards."
status: draft
tags: [okf, ai, trust, documentation]
generated: { by: codex/gpt-6, at: "2026-12-12T06:55:13Z" }
---

![A stamp beside a stack of papers in a steel tray](images/photo-cover.jpg)

A customer wants to return a coffee machine. It arrived 21 days ago.

One page on your company wiki gives customers 14 days. Another gives them 30. Your AI assistant has found both and drafted a polite refusal.

Would you send it?

I’d hesitate. Even a perfect citation would only tell me where the assistant found the rule. I’d want to know who checked it and whether anyone changed it afterwards.

That question is why I built **the OKF Viewer**, an open source web app. You can [search your team’s documents](details/search.md) in a browser. When you [open a page](details/reading.md), its review status appears right below the title. Your AI assistant can read the same pages and see the same status.

# How a review travels with a document

The letters OKF stand for [Open Knowledge Format](https://okf.md). It’s a simple way to organise knowledge in folders of text files. Each page is written in Markdown, a plain text format you can read in any text editor.

Imagine opening the returns policy in one of those files. Above the first paragraph, a few lines can tell you who wrote the policy, when it last changed and who checked it.

That’s what drew me to [OKF](glossary.md#okf). If my team switches to another app, those details travel with the policy. We can still read them even if we never open the viewer again.

My app takes those dates and answers a question that’s easy to miss when you’re in a hurry. **Did someone check the version I’m reading now?**

# The green tick that lasted a day

Imagine this history for the 14-day page.

On Monday, someone in customer service checks the policy against the terms of sale. The page says 30 days. Everything matches.

On Tuesday, an editor adds the 14-day limit for refurbished machines. While tidying up the heading, they leave out the word “refurbished”.

On Wednesday, the assistant finds the page. The name of Monday’s reviewer is still on the page.

Would you want your name under that sentence?

# What the app shows on Wednesday

The viewer compares the date of the last edit with the dates of the recorded checks. Tuesday’s edit came after Monday’s review, so the badge on the returns policy now reads **Unverified**.

I use three [review labels](details/trust.md). A named person who checked the current text earns it **Human-reviewed**. A recorded check by a team or an automated process can give it **Machine-confirmed**. With no qualifying check on record, the page reads **Unverified**.

That last word covers several possibilities. An editor might have fixed a comma five minutes ago. Someone might have changed a refund period. A colleague might have checked the new text and forgotten to record it.

I want to know which happened before I send the email.

Here’s what a current review looks like in the app. In this example, a person checked a definition of gross margin after an AI agent wrote it.

![A green Human-reviewed badge below the title of a sample business metric](images/trust-reviewed.png)

![The history beside the page shows its sources, author and recorded checks](images/trust-provenance.png)

Clicking the badge opens the history. I can see the dates and follow the sources.

A badge has limits. The viewer relies on the information the author supplies. It cannot tell whether the reviewer read the terms carefully or whether someone forgot to update a date.

# What I would want the assistant to say

Back at the returns desk, I would be happy to see a draft like this.

> I found two return periods. The 14-day page changed after its last recorded review. Can you check whether the order was for a new or refurbished machine?

That is an example of a response I would ask for. The viewer supplies the evidence. The assistant still needs instructions about how to use it.

People search the library in a browser. An [AI agent](glossary.md#agent) can search the same pages and read the review labels through a connection called [MCP](details/mcp.md). That gives both readers a way to point to the same sentence.

Suppose the order was for a new machine. The support worker finds the terms that applied on the purchase date. They allow 30 days for new machines and 14 for refurbished ones. The customer is within the return period.

There is still a problem waiting for the next person on the shift.

# Leave the question where it went wrong

A support worker could post a message in a team chat. By Friday, finding it might mean remembering who was on shift on Wednesday.

I wanted the question beside the sentence itself.

![A comment bubble beside a paragraph in the espresso machine manual](images/comment-bubble.png)

In [comment mode](details/comments.md), I can select the heading and ask “Should this say refurbished machines only?” An agent can also leave a comment under its own [account](details/accounts.md). The source document stays untouched.

An editor can fix the heading in the original file. A reviewer can check the corrected page against the terms and record that check. The next reader sees what happened after Tuesday.

# What is open

I still need a human decision when two reviewed pages disagree. Both could be accurate for different customers. Neither review date tells me what the company promised on a particular day.

For a small experiment, try this with a policy your team quotes often. Open the page, find the last edit and look for the person who checked that version. Then ask a colleague to do the same.

If you get two different answers, which one would you put in an email to a customer?

# Try it with an espresso machine manual

The [OKF Viewer repository](https://github.com/arpablo/HenniOKFMono) includes an espresso machine manual you can explore without using customer data.

I’d start with the [installation guide](details/installation.md). Open the sample manual and search for “descaling”. Check the review badge, then use the [graph](details/tags-and-graph.md) to see which other pages link to the procedure.

The [feature guides](details/index.md) cover three more things you can try.

* **Build your own library.** [Configure the viewer](details/configuration.md), [add sources and organise folders](details/sources-and-folders.md), then [choose a reading style](details/styles.md).
* **Follow a new owner through the manual.** Use a [reading map](details/maps.md) to get from unpacking to the first espresso. See how [safety warnings](details/hazards.md) appear beside the steps that need them through [embeds](details/embeds.md).
* **Compare two machines.** The [concept profile](details/concept-profile.md) links the descaling instructions for one model to the instructions for the other. You can also explore [skills and plugins](details/skills-and-plugins.md) for AI assistants and choose which [extensions](details/extensions.md) to enable.
