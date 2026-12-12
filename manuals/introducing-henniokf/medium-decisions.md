---
type: Article
title: "How I Build Apps with AI. I Write the Spec First."
description: "Why I go back to the same short document every time I want to add a feature, and how I decide what the AI should build next."
status: draft
tags: [okf, ai, software, development]
generated: { by: codex/gpt-6, at: "2026-12-12T07:14:23Z" }
---

![A small wooden card cabinet with a steel brain on top](images/photo-card-cabinet.jpg)

Imagine you’ve built an app with AI. It works. You show it to a colleague, who tries it for five minutes and asks a perfectly reasonable question.

“Could I use this to correct a mistake in the manual?”

I could type that sentence into my coding assistant and let it get to work. But I already have a question for my colleague.

**When you spot a mistake, should you be able to change the manual everyone reads?**

If the answer is yes, we’re building an editor. If the answer is “I just want to tell the author”, we’re building a way to give feedback.

I’d like to make that decision before the AI writes a single line of code.

# The first thing I ask AI to help me write

The best way I’ve found to build an app with AI is to write a specification first. I call it a spec. It’s a plain description of who will use the app, what they need to do and how I’ll know it works.

I ask the AI to help me find the decisions I’ve overlooked. Here’s a prompt you can use.

> Help me write a short spec for the first version of this app. Ask me one question at a time. Start with the person who will use it and the job they need to finish. Leave the code until we agree on the spec.

I like to start with one task I can try myself. That keeps the first version small enough to build and gives me a reason to open it as soon as it runs.

# What the first spec might look like

I built the [OKF Viewer](medium-trust.md), a web app for reading documents. The documents live in ordinary text files organised according to the [Open Knowledge Format](https://okf.md).

Here’s how I’d describe a first version of that app today.

> A café owner needs to find out how to clean an espresso machine. They have the manual and know the name of the part.
>
> They should be able to search the manual in a browser, open the relevant instructions and see who last checked them, if that information is available.
>
> The original manual must stay untouched.
>
> I’ll try it by searching for “water tank” and finding the cleaning instructions without having to know which chapter they’re in.

That fits on the screen. I can read it back to someone who runs a café. They might tell me that the first thing they’d search for is “the light is flashing”.

I’d much rather hear that now.

Once the task makes sense, I save the spec with the project. Then I ask the coding agent to build that version, run its tests and tell me how to try it myself.

# The second version starts in the same document

Now my colleague reads the instructions and spots a mistake. We talk it through. They want to alert the author. The author still decides what goes into the manual.

This is where I go back to the spec. I keep the sentence about leaving the original manual untouched and add a new requirement.

> A reader who spots a mistake can leave a comment beside the passage. The person responsible for the manual can read the comment in context and reply. The published instructions stay the same.

I ask the agent to read the revised spec and tell me which decisions are still open before it starts work.

One question changes the whole experience. Who can see a comment?

Imagine a customer writes “We tried this on machine 4827 at our Berlin shop and the leak came back.” Would they expect every other customer to see that?

Here’s the sentence I’d add to describe how the viewer handles that question.

> Readers can see their own conversations. Administrators can see all of them.

Now I can give the agent an instruction I can reuse for every extension.

> Read the updated spec. Tell me what will change and which existing behaviour might be affected. Wait for my go-ahead. Then implement the change and test both the new feature and the earlier requirements.

![A comment beside the passage it refers to in the espresso machine manual](images/comment-bubble.png)

# I try the new feature and the old promise

I open the manual as a reader, leave a comment and look for the reply. Then I open the same page as a different reader. Can I see the first reader’s message?

I also check the original file. Has a single word changed?

That last check comes from the first version of the spec. It would be easy to forget if all the agent had to work with was my latest request to add [comments](details/comments.md).

There are two ways this trial can send me back to work.

If the second reader can see the message, the app breaks a rule we agreed on. I ask the agent to fix it and add a test.

If the app works exactly as described but my colleague can’t tell whether anyone has read the message, we’ve learnt something new. Would a simple acknowledgement help? I ask, decide and revise the spec before we build again.

# Why the decisions keep coming

In the first three days of building the viewer, my [decision log](https://github.com/arpablo/HenniOKFMono/blob/work/context/decisions.md) reached entry 47. Some entries confirmed several suggestions from the agent. Others changed a choice I’d made earlier that day.

I find it useful to keep two questions separate.

**What should the app do today?** That belongs in the spec. I rewrite the relevant passage when I change my mind, so the agent has one current answer.

**Why did I choose that?** That belongs in the decision log. If I reconsider who can read comments six months from now, I want to remember the customer who might mention a shop or a machine number.

The more useful the app becomes, the more people can tell me what they need next. I expect the spec to change every time I learn something that changes what we should build.

# What is open

A spec can tell me whether the app does what I asked. I still have to find out whether I asked for the right thing.

I’d give the café owner the app and ask them to find out why the light is flashing. Then I’d keep quiet and watch what they type.

Whatever they try first might be the opening sentence of my next revision.
