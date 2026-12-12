---
type: Article
title: "How I Build Apps with AI, One Version at a Time"
description: "I start with a short spec and a handful of features. My colleagues bring their own requirements, and our automated tests grow with every version."
status: draft
tags: [okf, ai, software, development, testing]
generated: { by: codex/gpt-6, at: "2026-12-12T07:21:53Z" }
---

![A small wooden card cabinet with a steel brain on top](images/photo-card-cabinet.jpg)

When I build an app with AI, I want to get to the first version I can use and show my colleagues as quickly as possible.

By then I’ve solved one problem for myself. My colleagues see the app through the work they do every day. They bring their own requirements. Some fit together beautifully. Others pull the app in opposite directions.

That’s when I go back to the document I wrote before the first line of code.

# I start with the smallest version I can use

The best approach I’ve found is to write a specification first. I call it a spec. For the first version, I write down the few things the app has to do for me to start using it.

I built the [OKF Viewer](medium-trust.md), a web app for reading documents stored in the [Open Knowledge Format](https://okf.md). Here’s how I’d explain my approach using a stripped-down version of that app.

> I have a manual in a folder of text files. I want to open it in a browser, browse the contents and search for a word. When I select a result, I want to read the page it came from.

That’s enough for a first version. I can put an actual manual in the folder, look up a part and see whether I can find the instructions I need.

I save the spec with the project. Then I ask the AI to build that version and write automated tests for the behaviour I’ve described.

One of those tests could open a sample manual, search for “water tank” and check that the result leads to the right page. I want that test from the start. In a few weeks I’ll be thinking about something else entirely.

# My colleagues bring the next set of requirements

Once the first version works, I show it to my colleagues. Having something they can use gives us a common starting point. Each person can take a task they already do and see how the app would fit into it.

Take [search](details/search.md). Imagine two colleagues who work with the same collection of espresso machine manuals.

A colleague in customer support needs to search **all the manuals at once**. A customer has described a fault over the phone and can’t remember which model they own.

A colleague in the workshop needs to search **only the manual for the machine on the bench**. A procedure for a similar model could be wrong for this one.

Both requirements make sense. If I pass them to the coding agent one at a time, the last conversation could easily decide how search works for everyone.

# I update the spec and we talk it through

I put both requirements into the same document. Then I write down how I think the next version should work and take that draft back to my colleagues.

> A search from the library home page covers all manuals. A search from inside a manual starts in that manual. Readers can see where they’re searching and change it.

Now we can walk through both jobs together. The support team can start at the library. The workshop team can open the manual for the machine in front of them.

There’s still a decision to make. What should happen when a search inside one manual finds nothing, but another manual has six matches?

Showing those six results straight away would save a click. It would also break the promise we just made to the workshop.

Here’s the sentence I’d add after that discussion.

> If the current manual has no matches, say so and offer to search all manuals for the same words. Let the reader decide whether to broaden the search.

![The OKF Viewer shows the search field and the manual selected for the search](images/search-field.png)

Once we agree on the revised spec, I ask the AI to implement it. I can give the same document to the people who will use the app and to the agent that will build it.

# The tests grow with the app

I’m keen to try the new search as soon as it works. I’m much less likely to open the original sample manual and repeat every check I made several versions ago.

That’s why I make automated tests part of every round of development.

The first version already has a test for finding a page and opening it. The next version adds tests for searching across manuals and staying inside one manual. The decision we made about an empty result adds another.

There’s a [browser test in the viewer](https://github.com/arpablo/HenniOKFMono/blob/work/apps/bundle-viewer/e2e/library.spec.ts) that does exactly that last check. It looks for the word “revenue” in a lamp manual.

I like that example because you can predict the result without knowing anything about the code. The word belongs in the financial documents elsewhere in the test library.

The test checks that the app reports no matches in the lamp manual. It then follows the link to search the whole library and checks that results appear for the original word.

Now imagine the next change accidentally makes every search cover the whole library. The support team might be delighted with the new version. The workshop would have a problem. That earlier test should catch it before I show them the update.

You can see the tests accumulate in the [project history](https://github.com/arpablo/HenniOKFMono/blob/work/context/status.md). An early run recorded 136 passing tests. A later one recorded 271. In a recent run, 539 tests passed and six were skipped. The browser tests run separately.

Every time I ask the AI to extend the app, I ask it to add tests for the new requirements and run the existing tests too. If an old test fails, I want to know which earlier decision is at stake.

# What happens when we change our minds?

Sometimes the new code breaks something we still need. Then we fix the code. Sometimes we’ve deliberately changed how the app should work. Then I check that the spec explains the change and that the test now checks the new agreement.

I keep a [decision log](https://github.com/arpablo/HenniOKFMono/blob/work/context/decisions.md) alongside the spec. In the first three days of building the viewer, it reached entry 47. Some entries confirmed several proposals at once. Others revised a decision I’d made that same day.

The spec tells me what we want today. The log helps me remember why. The tests keep checking whether the app still does it.

# What is open

The tests can tell me that the workshop search stays inside one manual. They can’t tell me whether a technician in a hurry will notice which manual is open.

For that I need to put the working version back in my colleagues’ hands. They try it on their own work, bring the next set of requirements and help me decide what belongs in the next version.

I open the same spec again.
