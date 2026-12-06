# Decisions

What the user decided and what Claude determined, with date. Read before
changing a determination, before asking a question that may already be
decided, or before entering a new decision. New decisions of the user are
appended with the next number. Own determinations go into the second list
with the next letter and are named to the user. A changed decision stays
with its date; the new one gets a number of its own.

## Decided by the user

On 2026-12-06:

1. **A monorepo for OKF applications.** This repository holds the
   reusable components for applications in the Open Knowledge Format. It
   is completely standalone and names no other repository as its origin.
   `AGENTS.md` and `context/` record the rules and the state of knowledge.
2. **A knowledge bundle.** `knowledge/` holds an OKF bundle that explains
   the structure and the components of this repository, so that another
   language model can learn its way around from it.
3. **Language.** The chat with the user is German; every file of the
   repository is English.
4. **No knowledge base for now.** The package `@okfmono/okf-knowledge-base`
   is removed; a knowledge base starts anew when it is needed. Nothing of
   it is kept in the other packages.
5. **No extensions of the format.** The packages read OKF as the standard
   defines it and add nothing to it: the warning block (a fenced block
   `warning` rendered as a safety notice, with the finding `warning-block`)
   and the link scheme `okf-bundle:` between bundles are removed. A link
   with `okf-bundle:` is a link with another scheme (`link-scheme`).

## Determined by Claude, unconfirmed

On 2026-12-06:

- **A. The scope `@okfmono`.** The packages are named `@okfmono/okf`,
  `@okfmono/okf-index`, `@okfmono/okf-react`. They are private and not published.
- **B. Four packages, cut along dependencies.** The reading core needs
  only Node and the Markdown and YAML libraries; the index adds SQLite;
  the React components sit on top. (Cut into four packages at first;
  the knowledge base was removed by decision 4.) What belongs to
  one application stays out: environment and root directory, accounts and
  roles, routes and pages, Git sources and the sync, records (folders,
  comments, ratings, tags), the type library, style variants, the graph
  view and the agent interface (MCP). Each depends on an application's
  storage or permissions; a later package may take one of them once a
  second application needs it.
- **C. Source packages without a build.** `exports` points at the
  TypeScript files; each module is a subpath (`@okfmono/okf/resolve`),
  there is no barrel file. Applications compile the packages along
  (`transpilePackages` in Next.js).
- **D. The index is configured, not tied to an environment.**
  `configureIndex()` names the index file, where a bundle lies and,
  optionally, the addresses of pages, media and bundle pages; the defaults
  are those of `@okfmono/okf/addresses`. The views of a reading page
  (`view.ts`) belong to the index package and define their own types of
  the table of contents.
- **E. Labels as sections.** The OKF components take `t: OkfLabels`, the
  sections `reading`, `trust`, `markers`, `contract` and `findings` in
  English (`okfEn`) and German (`okfDe`). An application spreads them into
  its own dictionary.
- **F. Void since decision 5.** The scheme `okf-bundle:` for links from
  one bundle to a page of another.
- **G. Void since decision 4.** The keys `x-henni-id`, `x-henni-origin`, `x-henni-lang`** of the
  knowledge base bundle stay as they are, so that existing knowledge base
  bundles are read and imported again unchanged.
- **H. The field `phase`** of the finding codes is dropped: it named
  stages of a project, not of OKF, and nothing read it.
- **I. License Apache 2.0**, with `NOTICE` naming the copyright holder and
  the third-party fixtures.
- **J. The lock file is made with npm 11**, because npm 10 fails without
  one (`context/memory.md`); `npm ci` works with both.
