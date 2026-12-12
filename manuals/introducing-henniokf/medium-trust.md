---
type: Article
title: "Your AI Assistant Has Read Both Versions. Which One Should It Trust?"
description: "How the Open Knowledge Format records who checked a document and how the web app I built makes that information available to people and AI agents."
status: draft
tags: [okf, ai, trust, documentation]
generated: { by: codex/gpt-6, at: "2026-12-12T06:59:49Z" }
---

![A stamp beside a stack of papers in a steel tray](images/photo-cover.jpg)

A customer wants to return a coffee machine. It arrived 21 days ago.

One page on your company wiki gives customers 14 days. Another gives them 30. Your AI assistant has found both and drafted a polite refusal.

Would you send it?

I’d hesitate. Even a perfect citation would only tell me where the assistant found the rule. I’d want to know who checked it and whether anyone changed it afterwards.

**Did anyone check the version I’m reading now?**

That’s exactly the question the [Open Knowledge Format](https://okf.md), or OKF, helps answer. It gives authors a standard way to record who wrote a page, when its content changed and who checked it afterwards.

# The review travels with the policy

Imagine opening the returns policy in a text editor. In [OKF](glossary.md#okf), each page is a plain text file written in Markdown. Just above the policy itself, you might find a few lines recording two dates.

Someone in customer service checked the policy on Monday. An editor changed it on Tuesday.

Even if you’ve never seen the software my team uses, you can spot the problem. Monday’s review tells you nothing about Tuesday’s change. Both dates travel with the policy whenever you move the file to another app.

# Why I built the OKF Viewer

When I’m answering a customer, I don’t want to open files and compare dates. I want to see the review status as soon as I find the policy.

So I built **the OKF Viewer**, an open source web app that reads OKF files. You can [search your team’s documents](details/search.md) in a browser. When you [open a page](details/reading.md), the app shows the review status just below the title.

I wanted AI assistants to have access to that information too. So I added a server to the viewer that speaks the [Model Context Protocol](details/mcp.md), or MCP.

# The word that went missing

Let’s look at what happened between Monday and Tuesday.

On Monday, someone in customer service checks the policy against the terms of sale. The page says 30 days. Everything matches.

On Tuesday, an editor adds the 14-day limit for refurbished machines. While tidying up the heading, they leave out the word “refurbished”.

On Wednesday, the assistant finds the page. The name of Monday’s reviewer is still on the page.

Would you want your name under that sentence?

# What the app shows on Wednesday

The viewer compares the date of the last edit with the dates of the recorded checks. Tuesday’s edit came after Monday’s review, so the badge on the returns policy now reads **Unverified**.

The viewer uses three [review labels](details/trust.md). If a named person checked the current text, the badge reads **Human-reviewed**. A recorded check by a team or an automated process can give it **Machine-confirmed**. With no qualifying check on record, the page reads **Unverified**.

That last word covers several possibilities. Someone might have changed a refund period. A colleague might have checked the new text and forgotten to record it.

I want to know which happened before I send the email.

Here’s what a current review looks like in the app. In this example, a person checked a definition of gross margin after an AI agent wrote it.

![A green Human-reviewed badge below the title of a sample business metric](images/trust-reviewed.png)

![The history beside the page shows its sources, author and recorded checks](images/trust-provenance.png)

Clicking the badge opens the history. I can see the dates and follow the sources.

A badge has limits. The viewer relies on the information the author supplies. It cannot tell whether the reviewer read the terms carefully or whether someone forgot to update a date.

# What I would want the assistant to say

Through the viewer’s MCP server, an [AI agent](glossary.md#agent) can search for “returns” and read both policies. Where I see a badge in my browser, the agent receives the review status alongside the text.

Back at the returns desk, here’s the answer I’d like to get.

> I found two return periods. The 14-day page changed after its last recorded review. Can you check whether the order was for a new or refurbished machine?

I’d have to ask the assistant to flag conflicting policies and check their review status. MCP gives it access to the evidence. The decision about which policy applies still depends on the order.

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
