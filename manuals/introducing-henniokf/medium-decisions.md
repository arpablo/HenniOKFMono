---
type: Article
title: "I Let AI Write the Code. I Made 47 Decisions."
description: "Three choices from the first three days of building an open source app with a coding agent, including one I reversed the same day."
status: draft
tags: [okf, ai, software, development]
generated: { by: codex/gpt-6, at: "2026-12-12T06:29:12Z" }
---

![A small wooden card cabinet with a steel brain on top](images/photo-card-cabinet.jpg)

Decision 43 told the software to forget what I was looking at. Decision 44 told it to remember.

I made both on the same day.

I was building a web app with an AI coding agent. The app, called the OKF Viewer, lets people read and discuss documents. You can also ask an AI assistant to search the same collection.

By the time I asked for an article about the project, the decision log had reached number 47. The first entry was dated 6 December 2026. Number 47 was dated 8 December.

Some entries cover a whole feature. Others simply confirm a batch of suggestions from the agent. My favourite pair concerns a small panel on the right of the screen.

# What should happen on the next click?

Imagine reading a manual for an espresso machine. You open a panel beside the page. It shows who wrote the instructions and when someone checked them.

You can switch the panel to a graph. Each dot is a page. A line between two dots means one page links to the other.

![The pages of an espresso machine manual connected by their links](images/graph.png)

You are looking at the page about descaling. A link takes you to the page about the water tank. What should the panel show now?

In decision 43 I picked the details of the new page. That seemed reasonable. You have a new subject. You might want to know who checked it.

Then consider why you opened the graph. Perhaps you are following a trail through the manual to find out which cleaning procedures mention the tank. Every time you follow a link, the graph disappears. Every time, you have to open it again.

Decision 44 keeps the panel in the view you chose.

Both behaviours are easy to describe to a coding agent. Both could pass a test written for them. The useful work was imagining the second click.

# The account system I changed my mind about

On the first day I wanted accounts. Readers needed to leave comments. Someone had to create accounts and manage access. AI agents needed their own way to sign in.

Decision 16 set out those roles. The first design included a custom account system.

By decision 17 I had asked for it to be replaced. I wanted an established sign-in library with support for passwords, passkeys and API keys. We chose Better Auth.

The interesting part of that entry is the last line. It says which earlier design decisions are withdrawn and which ones take their place.

Think about what an agent sees when it opens a project. There may be an old plan, recent code, a partly finished test and a comment explaining why somebody liked the old plan. Each can look convincing in isolation.

I want the record to answer a simple question. If the agent finds the old design tomorrow, can it tell that I changed my mind?

# A comment on a single sentence

The word “comments” sounds like a fairly complete request until you try to leave one.

Suppose a manual tells you to use a particular cleaning product. You know the product has changed. You want to ask the author to check that one sentence.

You could leave a note at the bottom of the page and quote the sentence. The next reader would have to find the passage and work out whether your note still applied.

I wanted a reader to be able to point.

![A small bubble beside the paragraph shows one open comment](images/comment-bubble.png)

Decision 46 describes the interaction. A paragraph with open comments gets a small bubble with a count. Click it and the discussion opens beside the text. To start a thread somewhere new, choose [comment mode](details/comments.md).

There is a useful way to turn that decision into a test. Give someone a page with one existing comment and ask them to read it. Watch whether they have to figure out how to write a comment first.

# What I would put in a decision log

You can try this on your next change with a single text file. Here is how I would boil down the panel decision today.

> **8 December. Keep the chosen view when the reader follows a link.**
>
> Someone exploring the graph needs to follow several links in a row. Reopening the graph after every click interrupts that task.
>
> This replaces the part of decision 43 that opened the details every time.
>
> To check it, open the graph and follow two links. Then choose Details and follow another link. Each view should stay where you left it.

That last paragraph is a check I would add now. It catches a tempting shortcut. Making the graph appear every time would fix the first half of the example and break the second.

I keep the [decision log](https://github.com/arpablo/HenniOKFMono) in the repository under `context/decisions.md`. The project instructions tell the agent when to consult it. Anyone reviewing the work can read the same history.

# What is open

At the end of those first three days, the viewer already had browser tests. There were still things I had yet to try, including signing in with a real passkey in a browser.

I would keep a separate list of those gaps beside the decisions. A decision tells me what I asked for. When someone asks whether a feature works on their phone, I want to be able to say what I actually tried.

If you use an AI coding agent, open your last project and find a choice you reversed. How would the next person working on it know which answer won?
