---
type: Tutorial
title: Step 5, a wiki for the team
description: Accounts with roles, comments on every passage, and an agent that proposes new versions of pages for an admin to accept.
tags: [tutorial, accounts, roles, comments, mcp]
generated: { by: claude-code/2.1.356, at: "2026-12-22T23:40:00Z" }
---

# What you get

Until now the wiki had one reader, you. Now the team comes in. Everybody
signs in, comments a passage and answers the others. An agent gets an
account too and takes part over the network. It turns a comment into a new
version of the page, and an admin accepts or rejects it.

Three packages join. `@okfmono/okf-accounts` keeps the accounts,
`@okfmono/okf-comments` the comments, and `@okfmono/okf-next` brings the
pages and routes for both. In your own application the first and the last
go into `dependencies`, followed by `npx npm@11 install` in the root. Copy
the list of `transpilePackages` from the `next.config.ts` of this step.

# The first admin

The first account becomes admin. So that no stranger takes it, the form
asks for a token that only you know. Write one into the file `.env.local`:

```bash
cd tutorial/step-5-team-wiki
echo "OKF_SETUP_TOKEN=<a long word of your own>" > .env.local
node wiki.ts sync
npm run dev
```

Open `http://localhost:3000`, enter the token and choose a name and a
password. After that the token has no use any more, and you can delete the
file.

The accounts and the comments lie in `.data/users/`. In the steps before you
could delete `.data/` at any time. From now on it belongs in your backup.

# Open the accounts

One call sets up the accounts and the comments. Every page and every route
waits for it, and it does its work only once:

```ts
export const openAccounts = () =>
  setUpInstance({
    dataDirectory: ".data",
    appName: "Team Wiki",
    fallbackUrl: "http://localhost:3000",
  });
```

The pages for signing in, for the own account and for the users come from
the package. A file per page connects each with its address, such as
`app/sign-in/page.tsx`:

```tsx
  await openAccounts();
  return <SignInPage searchParams={searchParams} firstAdmin={createFirstAdmin} t={okfEn} />;
```

These pages use classes of Tailwind CSS, so `app/globals.css` names the
place where they stand:

```css
@source "../../../packages/okf-next/src";
```

# Close the door

A page of the wiki asks for the account before it shows anything:

```ts
export async function member(path: string) {
  await openAccounts();
  return (await currentVisitor()) ?? redirect(signInPath(path));
}
```

A guest signs in and lands on the page they wanted. Call `member()` in
every page. A check in the layout alone is not enough, because Next.js does
not run the layout again for every page.

The route of the images is no page, so it checks by itself:

```ts
  if (!(await identify(request))) return new Response("Sign in first.", { status: 401 });
```

# The roles

| Role | May |
| --- | --- |
| user | read, comment, answer the own comments |
| admin | also answer and archive every comment, manage the users |
| agent | read, comment and answer every comment, over MCP with a key |

`can()` answers whether a role may do something. The header uses it to show
the link to the users only to an admin:

```tsx
                  {can(who.role, "users") && <Link href="/users">Users</Link>}
```

The link is only a courtesy. The page behind it and every action on it check
the role again.

# Comments

The page of step 3 needs two additions. The text gets the mark
`data-comment-body`, and `PageCommentMode` stands at the end:

```tsx
        <PageCommentMode bundle={bundle.slug} route={page.route} locale="en" t={t} />
```

It finds the paragraphs, headings, tables and images of the text and shows
the comments beside them. It talks to two routes, `/api/comments` and
`/api/comments/<id>`. The first one is this short:

```ts
export const { GET, POST } = commentsRoute(
  (bundle, route) => pageByRoute(bundle, route)?.title ?? null,
  openAccounts,
);
```

![A comment on a paragraph of the Team Handbook](../images/step-5-comment.png)

A comment never changes the bundle. It hangs on the place where it was
written, and the page `/comments` lists all of them.

# Agents over the network

In [step 4](step-4-agents.md) the agent started the wiki on your own
computer. Now it can call the website, and so can an agent on another
computer. The route `app/mcp/route.ts` serves the same tools:

```ts
export const { GET, POST, DELETE } = mcpRoute({
  ...WIKI,
  prepare: openAccounts,
  tools: registerProposeTool,
});
```

Because the agent has an account now, it also gets tools for comments. It
lists them, reads one and answers it. `tools` adds a tool of the wiki, which
the next section explains.

Create an account with the role agent on the page Users and then a key for
it. The key appears once. Put it into a variable and connect Claude Code:

```bash
claude mcp add --transport http team-wiki http://localhost:3000/mcp --header "Authorization: Bearer $TEAM_WIKI_KEY"
```

If the wiki of step 4 is still connected under this name, remove it first
with `claude mcp remove team-wiki`. Whoever has the key acts as the agent.
An admin can revoke it at any time.

# Let the agent propose

Nothing so far has changed a page. The packages only read, and that stays
so. Writing belongs to your application, in `src/proposals.ts`, and it
follows three rules:

1. The wiki writes to one bundle only, the Team Handbook.
2. The agent never writes a page. It leaves a proposal, and an admin decides.
3. A page that somebody changed in the meantime is not overwritten.

The agent gets the tool `propose_page`. It takes the page, the new text, a
reason and the number of the comment that asked for the change. `propose()`
puts all of it into a file in `.data/proposals/`, together with the text the
page has now.

The page `/proposals` shows an admin the difference line by line.

![A proposal with the lines that go and the lines that come](../images/step-5-proposal.png)

With "Accept" the wiki compares the page with the text the agent saw:

```ts
  if (source.body !== proposal.before) {
    throw new Error("The page has changed since. Reject the proposal and ask for a new one.");
  }
```

Then it writes the new text. The front matter records who did what. The
agent wrote the text and the admin checked it:

```ts
  const generated = { by: `process:${proposal.agent}`, at: proposal.created };
  let text = setKeys(source.raw, { generated });
  text = appendVerified(text, { by: `human:${admin}`, at: now });
```

`setKeys()` and `appendVerified()` come from `@okfmono/okf`. They work on
text and give text back, and every other line stays as it was.

So the page carries the badge "Human-reviewed", and its provenance names
both. The log of the bundle gets a line too. At the end the wiki reads the
bundle again, answers the comment and archives it.

The language model runs at the agent, not in the wiki. The wiki needs no
key for a model and works with any agent that speaks MCP.

# Try it

Create an account for a colleague and sign in with it in a second browser.
Comment a paragraph of the page "Rolling back". Then ask the agent:

```text
Are there open comments in the team wiki? Propose a new text where one asks for it.
```

Open "Proposals" as admin, accept the new text and look at the page. The
handbook lies in the repository, so `git diff tutorial/handbook` shows what
the wiki wrote, and `git restore tutorial/handbook` takes it back.

To open the wiki to the team, give it an address with HTTPS and name it in
the variable `OKF_URL`, such as `https://<subdomain>.<domain>`. The sign-in
accepts only that address.

In the root of the repository `npx vitest run tutorial/step-5-team-wiki`
runs the tests of the step.
