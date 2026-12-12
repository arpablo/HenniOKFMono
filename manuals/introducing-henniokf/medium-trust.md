---
type: Article
title: "I Found an Open Format for Knowledge. So I Built a Viewer for People and AI."
description: "What I loved about the Open Knowledge Format, why I built a web app for OKF bundles and how I gave AI agents access to the same knowledge through MCP."
status: draft
tags: [okf, knowledge, ai, open-source, mcp]
generated: { by: codex/gpt-6, at: "2026-12-12T09:56:50Z" }
---

![A stamp beside a stack of papers in a steel tray](images/photo-cover.jpg)

If you asked me to send you last year’s sales figures, I’d probably send you a spreadsheet.

If you asked me to send you everything you’d need to understand those figures, what would I attach to the email?

I’d have to find the definitions finance used, the decisions that changed them and the reasons some numbers in last year’s report look different when we run it today. I’d probably give you the name of someone to call.

That second question is what excited me about the [Open Knowledge Format](https://okf.md), or OKF. Here was a proposal for a standard way to organise knowledge so that someone else could take it away, open it and follow the reasoning.

I liked the idea enough to build an app for it.

I called it **the OKF Viewer**. It’s an open source web app for reading collections of knowledge called bundles. I also built an MCP server into the viewer so AI agents could explore the same collections.

Let me show you what a bundle can do with a puzzle from a retailer’s accounts.

# Where did the five euros go?

Acme is a fictional retailer in one of the [OKF project’s example bundles](https://github.com/arpablo/HenniOKFMono/tree/work/examples/okf-acme-retail). In February 2026, Acme changed how it calculated gross margin.

Let’s put some round numbers on a single sale.

| On the same €100 sale | Old calculation | New calculation |
| --- | ---: | ---: |
| Revenue | €100 | €100 |
| Cost of the product | €60 | €60 |
| Other costs included in this calculation | €0 | €5 |
| **Gross margin** | **€40** | **€35** |

The customer paid the same price. Acme paid the same bills. The five euros for handling, shipping and payment fees had been there all along. Finance had started counting them in a different place.

Imagine joining Acme in March. You see the drop in a chart. You could spend the morning looking for a supplier who raised prices.

Or you could open the page called [Gross Margin](https://github.com/arpablo/HenniOKFMono/blob/work/examples/okf-acme-retail/metrics/gross-margin.md).

It tells you what changed, when it changed and why. It links to the finance policy behind the decision and the calculation used to produce the figure. It even takes you to the old definition in case you need to reproduce an earlier report.

**I’d send you the spreadsheet and the bundle that explains it.**

# What’s in a bundle?

Open Acme’s [bundle](glossary.md#bundle) on your computer and you’ll find a folder. Inside are more folders with names like `metrics` and `policies`. Here’s a small part of it.

```text
okf-acme-retail/
    index.md
    metrics/
        index.md
        gross-margin.md
        gross-margin-legacy.md
    policies/
        index.md
        margin-standard.md
```

Each page is a text file written in Markdown. You can open it in a text editor. Each folder has an index that tells you what’s inside.

So far, you could do all of that yourself. What made me want to build software for OKF was the agreement about what goes at the top of a page.

Acme’s old definition, for example, contains these two lines.

```yaml
status: deprecated
superseded_by: /metrics/gross-margin.md
```

They tell any app that understands OKF that Acme has retired this definition and where to find its replacement. Nobody at Acme had to explain their filing system to me before I could build a viewer that followed that link.

And if someone builds a better viewer tomorrow, Acme can take the same folder along.

# What I wanted to see in a browser

I wanted to be able to [search for “margin”](details/search.md), open last year’s definition and see immediately that something had changed.

![The retired gross margin definition with a link to its replacement](images/deprecated-page.png)

That banner is the viewer’s way of displaying those two lines. I can follow the link to the current definition or stay on the old page if I’m checking last year’s report.

The new page gives me another reason to pause. An AI agent wrote it.

![A Human-reviewed badge on Acme’s current definition of gross margin](images/trust-reviewed.png)

Who checked the agent’s work? I can click the badge to find out.

![The page history shows the sources, the agent that wrote the page and the person who checked it](images/trust-provenance.png)

In Acme’s example, the agent wrote the page on 30 June. A person checked it on 1 July. OKF provides a way to record both events in the file. The viewer compares the dates and displays the [review status](details/trust.md).

If someone changes the definition again, I want to know whether anyone has checked the new wording. A review from July can’t answer that question for a change made in August.

# I wanted my AI assistant to follow the same trail

I could paste the current definition into a chat. But I’ve already done the interesting part by then. I’ve chosen which page to give the assistant.

What if I’m the new colleague who doesn’t even know there are two definitions?

That’s why I added support for the [Model Context Protocol](details/mcp.md), usually shortened to MCP. It gives an AI assistant a standard way to use tools provided by another application.

The viewer’s MCP server gives an authorised [agent](glossary.md#agent) tools to search the library, read a page and follow its links. When the agent reads a page, it also gets information such as its review status and which page replaces it.

Here’s a question I’d give an assistant connected to Acme’s bundle.

> Our gross margin dropped in February 2026. Did the products get more expensive? Find out what changed in how we measure margin. Show me the old rule, the new rule and the source for the change.

I’d expect a careful answer to distinguish two things. The bundle explains how a change in the calculation could lower the reported margin. To tell me whether suppliers also raised prices, the assistant would need evidence about actual purchases.

What I like about this arrangement is that I can open the same pages in my browser and check the answer myself.

# The viewer can read about itself

One of the bundles I keep in my own library is [the knowledge behind the viewer](https://github.com/arpablo/HenniOKFMono/tree/work/knowledge).

It explains how the project fits together, why the pieces are separate and what someone needs to know before changing the code. I can give a new developer and a coding agent the same starting point.

For instance, who can see a reader’s comment? A developer can [open the viewer](details/reading.md) and read about [accounts, comments and MCP](https://github.com/arpablo/HenniOKFMono/blob/work/knowledge/concepts/accounts-and-mcp.md). An agent can look up the same rule before suggesting a change.

And the article you’re reading lives in [another OKF bundle](index.md). Its glossary, screenshots and links to the feature guides are all in the folder.

I built the viewer because I liked the idea of a standard format for knowledge. Now I use that format to explain how I built the viewer.

# What is open

Someone still has to write down why finance changed the calculation. Someone has to connect the two definitions and check the new one. An empty field can’t tell me whether a review never happened or someone forgot to record it.

I’d start with one question that people in your organisation keep asking the same colleague. Next time they answer it, ask them where they looked and which older answer they’d warn you about.

Those three things would make a useful first bundle.

# Try it with Acme

The [installation guide](details/installation.md) explains how to run the [OKF Viewer](https://github.com/arpablo/HenniOKFMono) with the examples. Search for “gross margin” in Acme, open the older definition and follow the link to its replacement. Then try the question above with a connected agent.

The [feature guides](details/index.md) offer a few other ways to explore.

* **Trace a decision.** Follow the [graph of linked pages](details/tags-and-graph.md) back to a source. With a [reader account](details/accounts.md), you can [leave a question](details/comments.md) beside the passage.
* **Bring your own knowledge.** [Configure the viewer](details/configuration.md), [connect your sources](details/sources-and-folders.md) and [choose a reading style](details/styles.md).
* **Explore the optional extensions.** The [overview](details/extensions.md) links to [reading paths](details/maps.md), [reusable passages](details/embeds.md), [safety messages](details/hazards.md), [skills for agents](details/skills-and-plugins.md) and [lasting identities for pages](details/concept-profile.md).
