---
type: Tutorial
title: Step 6, let an agent build an app
description: A coding agent such as Claude Code builds a new application on the packages from one request, and you check what it made.
tags: [tutorial, agents, skill]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:40:00Z" }
---

# What you get

In the steps before you typed the code, or copied it. Now a coding agent
writes it. You say what you want, and it builds a second application, a
list of the pages that need attention because they are stale, a draft or
deprecated.

This chapter shows a real run. The folder
`tutorial/step-6-build-with-an-agent/` holds what the agent built. Only the
name and the description in its `package.json` were changed afterwards. The run took
less than six minutes. Yours will come out a little different, because an
agent never writes the same code twice.

# What the agent knows

You do not have to explain the packages. The repository holds a **skill**
for this work, a page of instructions for agents in
`.claude/skills/okf-app-building/`. It tells the agent which step of this
tutorial to copy, where to look a function up, which mistakes cost time and
how to check the result.

[Claude Code](https://code.claude.com) finds the skill by itself when a
request fits. To be sure, begin your request with `/okf-app-building`. Tell
another agent to read the file `SKILL.md` in that folder first.

# Prepare the ground

Work on a branch of its own. Then you see at any time what the agent
changed, and you can throw it away:

```bash
git switch -c review-list
claude
```

# Write the request

This is the request of the run. It also lies in the folder as `BRIEF.md`.
Besides it the agent was told only which folder is the repository, to
read its rules and skills, and which port it may use for a test:

```text
Build an application in apps/review-list. It shows an editor which pages of our bundles need attention.

- The bundles are those in examples/.
- A page needs attention when it is stale, a draft or deprecated.
- `node app.ts sync` reads the bundles. `node app.ts list` prints the pages with their reasons.
- A website shows the same list on its start page. A click on a title opens the page with its images and links.
- After a new sync the website shows the new state without a restart.

Write tests for all of it. At the end run the commands and the website as an editor would, and tell me what you checked.
Change nothing outside apps/review-list except package-lock.json, and do not commit.
```

It says nothing about packages, files or functions. Each part has its
reason:

- **What it is and for whom.** The agent has to decide many small things.
  It decides better when it knows the reader.
- **The rule in one sentence.** "Needs attention" could mean anything, so
  the request says what it means here.
- **What you will do with it.** Commands, pages and clicks are things you
  can check afterwards. "A good website" is not.
- **The proof.** The agent runs the result itself and reports what it
  checked.
- **The border.** The rules of this repository ask an agent to record its
  work in `context/`. In trial runs without the last line the agents changed
  eight or nine files there and elsewhere for one small application.

# What came back

The agent copied a step of this tutorial, deleted what it did not need and
wrote the rest. The heart is one function in `src/attention.ts`:

```ts
  if (staleness.state === "stale") reasons.push(`stale since ${staleness.since.slice(0, 10)}`);
  if (effective === "draft" || effective === "deprecated") reasons.push(effective);
  return reasons;
```

The packages know when a page is stale and which status it has. The
application only asks. The command and the website both call this function,
so they never disagree.

![The start page of the review list with two deprecated pages](../images/step-6-list.png)

# Check it yourself

The report of an agent is a claim. Four looks tell you whether it holds:

1. **What changed?** `git status --short` shows the new folder and the lock
   file, and nothing else.
2. **Does it run?** Use it as the request describes:

   ```bash
   cd apps/review-list
   node app.ts sync
   node app.ts list
   npm run dev
   ```

3. **Is the answer right?** Take one page of the list, open its file and
   look for the reason. Then take a page that is missing and ask why.
4. **What did it decide for you?** Read that part of the report first.

The last look matters most in this run. The agent reported a decision that
the request did not mention. When a source cannot be read, the `sync` stops
and keeps the old list. The tutorial goes on with the other sources. For a
list of problems the agent has a point, since a missing bundle would look
like a bundle without problems. If you see it differently, say so in the next
request.

The report also named a limit. Where a page embeds another page, the
website shows a link.

When everything is right, commit it. Then the next change starts from a
state you trust.

# Try it

The list of the run held two pages on 23 December 2026. Seven more pages of
the examples go stale on 31 December 2026, so your list may be longer.

Write a request of your own. Name the reader, the rule, what you will do with
the result, the proof and the border. Good first ideas are a list of pages
without a source, a glossary of all bundles or a page with everything that
changed last week.

In the root of the repository
`npx vitest run tutorial/step-6-build-with-an-agent` runs the tests that the
agent wrote.
