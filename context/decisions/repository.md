# Decisions: The repository

Decisions and determinations on the packages and their cut, language, names, licence, writing rules, skills of the repository, dependencies, releases, the optimization plan.
The rules for entries and the list of all of them are in
[decisions.md](../decisions.md).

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
4. **OKF as the standard defines it.** The packages read OKF v0.3 and add
   no extension of the format of their own; since decision 63 they also
   read the OKF Structured Concept Profile where a bundle declares it.
10. **Determinations A to S confirmed** (2026-12-06), as they stand below
    under "Determined by Claude, confirmed".
64. **Writing rules** (2026-12-09): the prose of this repository follows
    binding writing rules, kept in `context/writing-rules.md` and named
    in `AGENTS.md`. No dash, no semicolon, no colon in the prose of an
    article, sentences of at most 35 words, a list of phrases and stems
    to avoid, plain tone without artificial conclusions. Determination
    FM.
65. **Skills in the repository** (2026-12-10): the skills for recurring
    work are kept in English in this repository, for deploying to the
    VPS, writing the articles and writing bundles with the profile.
    Determination FP.
107. **No outside UI component library** (2026-12-20). The user asked why
    the viewer has none. Claude answered that decision 6 and determination
    O give the packages their own components with semantic classes
    `okf-*`, that Playground restyles the viewer through those classes with
    CSS alone, and that a library writing utilities into the markup, such
    as shadcn/ui, would take them away. Claude recommended staying with
    the own components and taking single unstyled primitives, such as
    those of Radix, only where a widget needs them, with classes `okf-*`.
    The user agreed ("Ja"). Determination IF documents it in
    `manuals/okf-ui-components`.
111. **Releases with tests on Windows** (2026-12-22). Asked whether a
    release should be automated (tests, images for `amd64` and `arm64`,
    the release itself), the user: "Ja. Und ich möchte beim Release auch
    Tests mit windows. Es soll dort auch per node.js installiert werden
    können. Die Tests sollen aber nicht bei jedem Push auf Main erfolgen".
    Determination IL.
114. **The optimization plan, backup first** (2026-12-22). The user agreed
    ("ja") to build priority 1 of `Optimierungen.md`, every setting in the
    backup, and the first change of priority 2, and to keep the plan with
    its corrected state on `main`. Determination IO.
115. **The rest of the optimization plan** (2026-12-22). The user wants to
    do the optimizations before other work ("Ich will erst die
    Optimierungen machen"). Priority 3 is the first of the remaining ones.
    Determination IP.
118. **What is worth doing of the rest of the plan** (2026-12-22). After a
    review of what the plan leaves open, the user chose links to a section
    in MCP and a command that checks a bundle. Publishing the packages and
    comparing copies wait until someone needs them. Determinations JD
    and JE.
127. **The packages stay in this repository, with a tutorial for own
    applications** (2026-12-22). The user first agreed to build the packages
    ready for npm and then decided to use them in this repository only:
    whoever wants an application of their own clones it and builds there. A
    new bundle, "Build your own OKF app", shows in five steps how one
    application grows: a command line that checks a bundle, one that
    searches, a website, access for agents over MCP, and a small team wiki
    in which an agent proposes new versions of pages from the comments. The
    code of every step lies runnable in the repository. Determination JO.
128. **A skill for building applications** (2026-12-23). The user: a skill
    in the repository leads an agent that builds an application on the
    packages, and a comparison shows whether it helps. Determination JR.
- **151. The example bundles have a repository of their own** (2026-12-26).
  All thirteen lie in the folder `bundles` of HenniOKFExamples, so that they
  can change without the code. The library from GitHub fetches them there.
  A small selection stays in `examples/`, so that the tests and Docker run
  without a second repository. The faulty bundles and the manuals stay.

## Determined by Claude, confirmed

On 2026-12-06:

- **A. The scope `@okfmono`.** The packages are named `@okfmono/okf`,
  `@okfmono/okf-index`, `@okfmono/okf-react`. They are private and not published.
- **B. Three packages, cut along dependencies.** The reading core needs
  only Node and the Markdown and YAML libraries; the index adds SQLite;
  the React components sit on top. What belongs to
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
- **F. License Apache 2.0**, with `NOTICE` naming the copyright holder and
  the third-party fixtures.
- **G. The lock file is made with npm 11**, because npm 10 fails without
  one (`context/memory.md`); `npm ci` works with both.

## Determined by Claude, unconfirmed

- **FM. The scope of the writing rules** (decision 64): they apply to
  text written new or rewritten in the bundles of `manuals/`,
  `knowledge/` and, when written anew, `examples/`, and to `README.md`
  and `INSTALL.md`. Existing text stays unless the task asks for a
  revision of the language. The ban on colons holds for articles only
  (a page of `type: Article` and the other pages of its bundle), as asked
  for the article on the profile. Code, YAML, URNs, warning blocks and
  quotations are not prose. There is no checking program in the
  repository; a `grep` finds the hard errors.
- **FP. Where the skills lie** (decision 65): in `.claude/skills/<name>/SKILL.md`,
  where Claude Code finds project skills, named `vps-deploy`,
  `article-writing` and `scp-bundle-authoring`. They hold no private
  name, domain or id of a machine: the deploy skill finds the machine
  with the connector. The specification, the writing rules and
  `INSTALL.md` stay the ground truth, the skills point to them.
- **HY. Overrides for `tar` and `sharp`** (2026-12-17, unconfirmed). The
  Dependabot alerts on `tar` below 8.0.2 and `sharp` below 0.35.5 come
  only through Transformers.js 3.8.1, which the user pinned (GX). Its
  update to 4.x would close them as well, but changes the encoder of the
  semantic search. So the root `overrides` set `tar` 8.1.9 and `sharp`
  0.35.6, and the pin stays. Both overrides go once Transformers.js is
  updated.
- **IL. How a release is made** (2026-12-22, unconfirmed). Decision 111. A
  release starts by hand with a version, and the tag is made only after
  every test is green; a pushed tag works too. "Installed with Node.js"
  is `npm ci` and `npm run viewer` from the source code, not an installer
  or a package in a registry. `latest` keeps following `main`, because a
  VPS may pull it; releases get `<version>` and `<major>.<minor>`. The
  images of `main` stay `amd64` only. `.npmrc` turns off the install
  scripts of dependencies for everyone, not only on Windows.
- **IT. The long tests run at a release** (2026-12-22, unconfirmed).
  Decision 115, and in the sense of decision 111. Firefox, WebKit and the
  load test stand in `long.yml`, called by `release.yml` and started by
  hand; a push still runs Chromium alone. `OKF_BROWSER` chooses one browser
  for a whole run, because the tests share one server and its state. The
  load test has no limit of time: a shared runner is too uneven for it, so
  it fails only on a wrong answer. What must not grow is counted instead, as
  statements, in every check. The Git host of the tests is
  `git http-backend` behind a small server of Node, not a Gitea in Docker.
  `okf-mcp` now declares `okf`, and `okf-react` declares `react` and
  `react-dom` as peers, as their imports always needed.
- **IU. The long files of `context/` by topic** (2026-12-22, unconfirmed).
  Decision 115, priority 9. The four long files stay as lists under their
  old names, because the repository refers to them and to the numbers in
  hundreds of places. The entries moved word for word into one file per
  topic, and decisions and status share the topics. No entry got a new
  number. A test compares the list with the files and finds a reference to
  a number that does not exist.
- **JE. The check of a bundle without the viewer** (2026-12-22,
  unconfirmed). Decision 118. `npm run check-bundle` builds a temporary
  index with the same code as the viewer, so its findings are the same,
  those between the bundles at the path included. It lives in
  `apps/bundle-viewer`, because it finds bundles at a path as `OKF_BUNDLE`
  does. Node.js runs the TypeScript itself, so it needs 22.18, while the
  viewer keeps 22. Only an error fails it by default. Library files and
  Git sources are left out: it checks what lies on the disk.
- **JR. The skill `okf-app-building`** (2026-12-23, unconfirmed). Decision
  128. One skill, which starts from a copy of a step of the tutorial and
  points to its chapters for the details. For the comparison four agents
  built the same small application (a command, a website and an MCP tool
  that list stale, draft and deprecated pages), two with the skill and two
  without. All four results passed the same checks. With the skill the
  agents used about 173,000 tokens on average, without it about 204,000.
  They were not faster, 14.0 against 13.0 minutes on a shared machine. Two
  runs per side show a direction at most. `AGENTS.md` already led the
  agents without the skill to step 4 of the tutorial. The section "What the
  steps leave out" and the advice on slow tests came after the comparison
  from what the agents reported, and were not measured again.
- **KX. Which example bundles stay here** (2026-12-26, unconfirmed).
  Decision 151. The eight that a test, the tutorial or the questions of the
  search quality use. The five others and the tests that concerned only them
  are gone, which takes 28 of 37 MB out of the image. The eight are copies:
  a change of one is made in HenniOKFExamples, and here only when a test
  needs it. The workflow "Sync" no longer runs for `examples/`.
