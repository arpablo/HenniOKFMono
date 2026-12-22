---
type: Tutorial
title: Step 5, a wiki for the team
description: Accounts with roles, comments on every passage, and agents that read and answer over the network with a key of their own.
tags: [tutorial, accounts, roles, comments, mcp]
generated: { by: claude-code/2.1.356, at: "2026-12-22T23:10:00Z" }
---

# What you get

Until now the wiki had one reader, you. Now the team comes in. Everybody
signs in, comments a passage and answers the others. An agent gets an
account too and takes part over the network.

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

![A comment on a paragraph of the Team Handbook](images/step-5-comment.png)

A comment never changes the bundle. It hangs on the place where it was
written, and the page `/comments` lists all of them.

# Agents over the network

In [step 4](step-4-agents.md) the agent started the wiki on your own
computer. Now it can call the website, and so can an agent on another
computer. The route `app/mcp/route.ts` serves the same tools:

```ts
export const { GET, POST, DELETE } = mcpRoute({ ...WIKI, prepare: openAccounts });
```

Because the agent has an account now, it also gets tools for comments. It
lists them, reads one and answers it.

Create an account with the role agent on the page Users and then a key for
it. The key appears once. Put it into a variable and connect Claude Code:

```bash
claude mcp add --transport http team-wiki http://localhost:3000/mcp --header "Authorization: Bearer $TEAM_WIKI_KEY"
```

If the wiki of step 4 is still connected under this name, remove it first
with `claude mcp remove team-wiki`. Whoever has the key acts as the agent.
An admin can revoke it at any time.

# Try it

Create an account for a colleague and sign in with it in a second browser.
Comment a paragraph of the page "Rolling back". Then ask the agent:

```text
Are there open comments in the team wiki? Answer the one about rolling back.
```

The answer stands below the comment, with the name of the agent.

To open the wiki to the team, give it an address with HTTPS and name it in
the variable `OKF_URL`, such as `https://<subdomain>.<domain>`. The sign-in
accepts only that address.

In the root of the repository `npx vitest run tutorial/step-5-team-wiki`
runs the tests of the step.
