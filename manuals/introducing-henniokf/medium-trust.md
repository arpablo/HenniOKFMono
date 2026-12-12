---
type: Article
title: "Your AI Assistant Has Read Both Versions. Which One Should It Trust?"
description: "A refund request on day 21 shows why I want to know who checked a policy and what changed afterwards."
status: draft
tags: [okf, ai, trust, documentation]
generated: { by: codex/gpt-6, at: "2026-12-12T06:27:35Z" }
---

![A stamp beside a stack of papers in a steel tray](images/photo-cover.jpg)

A customer wants to return a coffee machine. It arrived 21 days ago.

One page on your company wiki gives customers 14 days. Another gives them 30. Your AI assistant has found both and drafted a polite refusal.

Would you send it?

I would have a hard time answering even if the draft came with a perfect citation. I could follow the link, read the 14-day rule word for word and still have no idea whether it applied to this order.

I built the OKF Viewer because I wanted to see what happened to a page between the day someone wrote it and the day I needed it.

# The green tick that lasted a day

Imagine this history for the 14-day page.

On Monday, someone in customer service checks the policy against the terms of sale. The page says 30 days. Everything matches.

On Tuesday, an editor adds the 14-day limit for refurbished machines. While tidying up the heading, they leave out the word “refurbished”.

On Wednesday, the assistant finds the page. It still carries Monday's reviewer's name.

Would you want your name under that sentence?

A review from Monday tells me what someone thought of Monday's text. The more useful question is **who checked the page after its last edit?**

# What a reader can see

The [Open Knowledge Format](glossary.md#okf) lets an author record who wrote a page, when it changed and who checked it. The files are ordinary text. You can open them in an editor and read those details yourself.

I wanted someone answering a support ticket to see that information without ever opening the file. So the viewer puts a small badge below the page title.

![A green Human-reviewed badge below the title of a sample business metric](images/trust-reviewed.png)

I use three [review labels](details/trust.md). A named person who checked the current text earns it **Human-reviewed**. A recorded check by a team or an automated process can give it **Machine-confirmed**. With no qualifying check on record, the page reads **Unverified**.

That last word covers several possibilities. An editor might have fixed a comma five minutes ago. Someone might have changed a refund period. A colleague might have checked the new text and forgotten to record it.

I want to know which happened before I send the email.

![The history beside the page shows its sources, author and recorded checks](images/trust-provenance.png)

Clicking the badge opens the history. In this example from the viewer, an AI agent wrote a definition of gross margin and a person checked it afterwards. I can see the dates and follow the sources.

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

In [comment mode](details/comments.md), I can select the heading and ask “Should this say refurbished machines only?” An agent can also leave a comment under its own name. The source document stays untouched.

An editor can fix the heading in the original file. A reviewer can check the corrected page against the terms and record that check. The next reader sees what happened after Tuesday.

# What is open

I still need a human decision when two reviewed pages disagree. Both could be accurate for different customers. Neither review date tells me what the company promised on a particular day.

For a small experiment, try this with a policy your team quotes often. Open the page, find the last edit and look for the person who checked that version. Then ask a colleague to do the same.

If you get two different answers, which one would you put in an email to a customer?

The [OKF Viewer repository](https://github.com/arpablo/HenniOKFMono) includes an espresso machine manual you can explore without using customer data.
