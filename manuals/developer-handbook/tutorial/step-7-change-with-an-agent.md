---
type: Tutorial
title: Step 7, let the agent change it
description: A second request adds a feature to the application, with tests that fail first and a change small enough to read.
tags: [tutorial, agents, testing]
generated: { by: claude-code/2.1.356, at: "2026-12-23T08:40:00Z" }
---

# What you get

The review list of [step 6](step-6-build-with-an-agent.md) names a page when
it is already stale. An editor wants to know earlier. A second request adds
that, and this time you read the change itself.

This is a real run too. A new agent did it that knew nothing about the first
one. It took about three and a half minutes. The folder
`tutorial/step-7-change-with-an-agent/` holds the result.

# Write the request

```text
Extend apps/review-list. An editor wants to check a page before it goes stale, not after.

- A page whose stale_after date lies within the next 30 days joins the list with the reason `due`.
- The command and the website show the date for the pages that are due or stale.
- Everything else stays as it is.

Write the tests first and show me that they fail. Then make the change. At the end tell me which files you changed and why.
Change nothing outside apps/review-list, and do not commit.
```

Three things are new here:

- **Everything else stays as it is.** Without this line an agent may tidy up
  on the way, and you search for the change among the tidying.
- **The tests first.** A test that was never red proves little. When you see
  it fail before the change and pass after it, it tests the change.
- **Which files and why.** The answer is your guide through the diff.

# See the tests fail

The agent wrote the tests, ran them and showed the result:

```text
Test Files  2 failed (2)
     Tests  4 failed | 13 passed (17)
```

Four tests ask for something that does not exist yet. The thirteen others
show that the old behaviour is still covered.

# Read the change

`git diff` shows everything. Outside of the tests the agent changed one
file, `src/attention.ts`, and added this:

```ts
/** How long before its `stale_after` a page counts as due: 30 days. */
const DUE_MS = 30 * 24 * 60 * 60 * 1000;
```

```ts
  if (staleness.state === "fresh" && Date.parse(staleness.until) - now.getTime() <= DUE_MS) {
    reasons.push(`due on ${staleness.until.slice(0, 10)}`);
  }
```

The command and the website needed no change, because both take their
reasons from this one function. The skill asks for that in its section on
rules. It pays off with the second request, not with the first.

![The review list with pages that are due on 31 December 2026](../images/step-7-due.png)

# Look closely at the tests

A new test is good news. A changed or deleted one needs a look, because an
agent can also make a test pass by asking less of it. In this run the agent
replaced a test and said so in its report. The old one checked the
moment a page becomes stale. The new one checks the same moment and the
beginning of the 30 days:

```ts
  expect(reasons("2998-12-01T23:59:59Z")).toBeUndefined();
  expect(reasons("2998-12-02T00:00:00Z")).toEqual(["due on 2999-01-01"]);
  expect(reasons("2998-12-31T23:59:59Z")).toEqual(["due on 2999-01-01"]);
  expect(reasons("2999-01-01T00:00:00Z")).toEqual(["stale since 2999-01-01"]);
```

It asks more than before, so the exchange is fine.

The report named a small departure as well. The request said the reason is
`due`, and the agent wrote `due on 2026-12-31`, to match
`stale since` in the older code. Accept that or send it back. One sentence is
enough for that.

# When it goes wrong

- **The agent goes in circles.** Stop it. Throw the change away with
  `git restore .` and `git clean -fd apps/review-list`, then ask again with a
  smaller request. Both commands delete what is not committed.
- **It wants to change a package.** Say no at first. Most of the time the
  function exists, and [The packages](../packages/index.md) names it.
- **It says that everything works, and it does not.** Show what you see, the
  command and its output. That helps more than "it is broken".
- **It makes the same mistake twice.** Write the rule into an `AGENTS.md` in
  the folder of your application and name that file in your request.

# Where to go from here

Go on in this rhythm, one request, one look, one commit. For access over
MCP or for accounts, name the step of this tutorial that has it, such as
"add accounts as in step 5".

In the root of the repository
`npx vitest run tutorial/step-7-change-with-an-agent` runs the tests of the
step.
