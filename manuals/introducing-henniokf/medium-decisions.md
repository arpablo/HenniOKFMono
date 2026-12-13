---
type: Article
title: "I Let AI Write the Code. My Job Became Making Decisions."
description: "In three days my decision log reached entry 47. Here’s how I use a short spec, a fresh chat and a growing set of automated tests to build an app with AI."
status: draft
tags: [okf, ai, software, development, testing]
generated: { by: codex/gpt-6, at: "2026-12-12T09:37:17Z" }
---

![A small wooden card cabinet with a steel brain on top](images/photo-card-cabinet.jpg)

Three days into building a web app with AI, I had a working application and 47 numbered entries in my decision log.

One of those decisions threw out a design we’d agreed on earlier that same day.

I’d set out to see how far I could get with an AI coding agent. What caught my attention was how often the work came back to me.

The agent could write the code for either of two perfectly reasonable solutions. I had to decide which one I wanted to live with.

**The faster the agent worked, the more time I spent making decisions.**

The app was the [OKF Viewer](medium-trust.md). People use it to read and discuss documents. AI assistants can search the same collection. I’ll use it to show you how I work, including what I’d put in a first specification and what I’d ask the AI before letting it write code.

# Give the AI a smaller job first

I start with the smallest set of features that would make the app useful to me. I write them down in plain language. That’s my first specification, or spec.

Here’s a simplified example you can try.

> I have a manual in a folder of text files. I want to browse it in a web browser, search for a word and open the page where I found it. The original files must stay untouched.

At this point I could ask the AI to build it. I find it more useful to ask it to find holes in the idea.

> Review this spec before writing any code. Find two ways to build exactly what I’ve described that would give the user different results. Show me a concrete example of each. Which decision do you need from me first?

Try that prompt on the word “search”.

One version looks through page titles. Another looks through every word of the manual. Both meet my description. Only one finds “water tank” halfway down a page called “Daily cleaning”.

Now I have a sentence to add to the spec.

> Searching for “water tank” must find “Daily cleaning” when those words appear only in the instructions.

I’ve made a product decision, and I’ve given the agent an example it can turn into an automated test. I ask it to build that first version, write the tests and tell me how to try it myself.

# The first version changes the conversation

As soon as I have something I can use, I show it to my colleagues. They bring requirements from their own work. I collect those requirements, revise the spec and take it back to them for discussion.

Here’s an example of why the order matters. Imagine two teams using the same library of espresso machine manuals.

Customer support needs to search every manual. A caller can describe the fault but has no idea which machine they own.

A technician has the machine right there on the bench. Instructions for a similar model could lead them to order the wrong part. They want results from that machine’s manual alone.

If I give those requests to a coding agent in separate chats, whoever spoke to me last could end up deciding how search works for everyone.

Instead, I put a proposal in the spec that both teams can read.

> Start a search on the library home page and it covers all manuals. Start inside a manual and it stays there. Always show the reader where they’re searching.

![The viewer shows which manual the search covers](images/search-field.png)

Then I ask both teams to walk through one uncomfortable case. The search finds nothing in the current manual. Six pages in other manuals match.

**What should the technician see?**

That’s a much easier decision to discuss than “How should search work?” Here’s the rule the [viewer uses](details/search.md).

> Tell the reader there are no matches in this manual. Offer to search the whole library. Keep the original search words.

Before we agree on the updated spec, I give the agent one more job.

> Read the revised spec alongside the previous version. Which decisions are still open? For each one, show how the alternatives would affect each team. Flag anything that contradicts an earlier requirement.

We discuss the answers together. Once we agree on the spec, I ask the agent to implement the change. Every extension goes through that same conversation. Sometimes the most useful thing I do is put two requirements on the same page so their authors can see where they disagree.

# The part I threw away

On the first day of the project, I wanted accounts for readers, administrators and AI agents. We had a design for handling sign-in ourselves.

I reconsidered. Maintaining a sign-in system would mean taking responsibility for every change to passwords, passkeys and access keys. I wanted to use a library already doing that work. We switched to Better Auth.

I kept both decisions in the log. Here’s how I’d condense [entries 16 and 17](https://github.com/arpablo/HenniOKFMono/blob/work/context/decisions.md#L80-L96) into a note for the next person who works on the app.

> **6 December.** Keep the three account roles. Use Better Auth for sign-in so we can rely on an established library. This replaces the earlier plan for a custom account system.

That last sentence matters. Imagine opening a new chat six months later. The agent finds a detailed plan for building a sign-in system. How would it know I’d abandoned it?

Some of the 47 entries confirmed several proposals at once. I let the agent suggest how to organise the code. I want to see the choices that affect what people can do, what data we keep and what I’ll have to maintain.

# Can a new chat pick up where you left off?

Here’s a test you can run before you change another line of code. Start a fresh conversation with an agent that can read your project. Give it no recap.

> Read the project files. What can a user do today? Which decisions have we reversed? What should you test before changing search? Point me to the file behind each answer and tell me where you’re guessing.

If the best answer is buried in yesterday’s chat, I know what to write down.

For a new project I’d start with three short files. You can copy these headings into yours.

| File | What I’d put in it |
| --- | --- |
| `SPEC.md` | Who uses the app, what we agreed to build and one example for each requirement |
| `DECISIONS.md` | Date, choice, reason and which earlier choice it replaces |
| `AGENTS.md` | Which files to read first, how to run the app and how to check a change |

The viewer grew a little further. Its [project instructions](https://github.com/arpablo/HenniOKFMono/blob/work/AGENTS.md) point to a [record of working features](https://github.com/arpablo/HenniOKFMono/blob/work/context/status.md), [lessons from earlier problems](https://github.com/arpablo/HenniOKFMono/blob/work/context/memory.md) and an [inventory of code and tests](https://github.com/arpablo/HenniOKFMono/blob/work/context/inventory.md). The [project documentation](https://github.com/arpablo/HenniOKFMono/tree/work/knowledge) lives alongside the code.

The [decision log](https://github.com/arpablo/HenniOKFMono/blob/work/context/decisions.md) keeps old choices under their original dates. I give each change a new number. That way a new agent can trace the history even if I switch coding tools.

I’d add a file when I find myself explaining the same thing to a new agent for the second time.

# Every version leaves behind more tests

The first time I try search, I’m happy to type “water tank” and see where it takes me. By the tenth change I’m thinking about the new feature. I’m unlikely to remember every example we agreed on along the way.

The automated tests repeat those examples for me. I ask the agent to add new tests with each extension and run the earlier ones too.

Here’s how the number of passing tests grew on the viewer. Each block represents roughly 27 tests.

```text
Early version       █████                 136
After account work  ██████████            271
Recent run          ████████████████████  539
```

The [project records](https://github.com/arpablo/HenniOKFMono/blob/work/context/status.md) give the first two counts. Six tests were skipped in the recent run. Browser tests run separately.

My favourite [browser test](https://github.com/arpablo/HenniOKFMono/blob/work/apps/bundle-viewer/e2e/library.spec.ts) looks for “revenue” in a lamp manual.

You can probably guess what it should find. The test checks that the viewer reports no matches in the manual. It then clicks the offer to search the whole library and checks that results appear for the same word.

That’s the workshop decision, still being checked long after everyone has moved on.

There’s a risk in asking the same AI to change the code and the tests. It can make them agree by changing what the test expects. So I include this instruction when I request an extension.

> Implement the agreed spec change. Add automated tests for the new examples and run the existing tests. If an earlier test fails, explain which promise it protects before changing what it expects. Tell me what you couldn’t test.

If we still need the old behaviour, the code needs fixing. If we’ve changed our minds, I want the revised requirement and the reason in writing before we change the test.

# What is open

How much programming do you need to know? I can judge the workshop example by watching the screen. I’d want someone who understands sign-in systems to review the account code before trusting it with customer data. I use that distinction to decide where I need help.

A passing test tells me the search stayed inside the manual. It can’t tell me whether a technician in a hurry noticed which manual was open. For that I need to watch someone use the app.

That’s where the next version starts. My colleagues try the app on their own work. I bring their requirements back to the spec, we discuss the choices and I let the agent build what we agreed.

If you’re about to ask AI to add a feature, try writing down two things first.

**What should someone be able to do tomorrow? What must they still be able to do from yesterday?**

Give the agent one example of each. Ask it to turn both into tests.
