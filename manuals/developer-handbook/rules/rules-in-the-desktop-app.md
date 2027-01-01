---
type: Guide
title: Rules in the desktop app
description: Three ways to bring a rule into the desktop app, what the app does with it, and what is different from a viewer on a server.
tags: [rules, findings, desktop]
generated: { by: claude-code/2.1.358, at: "2027-01-01T18:00:00Z" }
---

# Three ways in

The desktop app shows one bundle from your computer. It checks that bundle with the
same rules as a viewer on a server. Nobody signs in, so you need no admin to add a
rule.

| Way | What you do | Where the rule counts |
| --- | --- | --- |
| In the bundle | put a rule page into the bundle you open | in this bundle |
| Rule bundle | load a second bundle that holds your rules | in every bundle you open |
| In code | build the app from your clone | in every bundle your build of the app opens |

Begin with a page in the bundle. Take a rule bundle when several bundles have to
follow the same rules, or when you may not change the bundle you check.

# In the bundle

[Write a rule page](write-a-rule-page.md) and open the bundle in the app. There is
nothing to set. The page **Findings** of the bundle lists what the rule finds.

# A rule bundle

A rule bundle is an ordinary bundle with pages of the type `OKF-Rule`. A small one looks
like this.

```text
my-rules/
  index.md
  rules/
    no-source.md
    no-tags.md
```

1. Open the menu **File**, then **Rule Bundle**.
2. Choose the folder `my-rules`, or a zip file of it. Choose the folder of the bundle
   itself, not one that holds several bundles.
3. The app opens the page **Rules**. It names the rule bundle and how many of its rules
   can be applied, and lists each rule with the number of pages that break it.
4. Click on a number of pages to see the findings.

Without an open bundle, a message confirms your choice, and the rules count for the next
bundle you open. A folder dropped on the window is always opened as the bundle to
read, also when it holds rules.

Only one rule bundle is loaded at a time. Another one takes its place, and **Remove Rule
Bundle** in the same menu takes it away.

# In code

[Write a rule in code](write-a-rule-in-code.md) in your clone, then build the app from
it.

```bash
cd apps/desktop
npm ci
npm run build
npm start
```

`npm run dist` makes an app to install. An installed app from the website does not
know your rule until it is part of the repository and the app has been installed anew.

# How they work there

- **They add up.** The rules of the open bundle, those of the rule bundle and the
  built-in ones all count. None replaces another.
- **They stay.** The app keeps the path of the rule bundle and loads it again at its next
  start. It reads the folder in its place and makes no copy.
- **They follow your changes.** Save a rule or a page, wait a few seconds and reload with
  **Reload** in the menu **View**. Reload once more if the finding is still the old one.
- **A finding leads to its rule.** The link **Read the rule** opens the page of the rule,
  also when it stands in the rule bundle. Otherwise the app leaves that bundle out of its
  lists, its search and its graph.
- **Agents see them.** The tool `list_findings` gives the same findings. For an agent the
  rule bundle is a second bundle it can read.
- **They change nothing.** The app writes neither into the bundle nor into the rule
  bundle, and no rule page decides whether the bundle conforms with OKF.

# What is different from a server

| | Viewer on a server | Desktop app |
| --- | --- | --- |
| Who chooses the rules for all | an admin, from the bundles of the library | you, from a folder or a zip file |
| Leave a bundle out | yes | no, remove the rule bundle instead |
| Other names of a type or tag | count, with the vocabulary | do not count |

The last row matters for `for` and `links-to`. The app has no vocabulary, so a rule
for `Recipe` does not reach a page of the type `Rezept`. Write a second rule for the
other name.

# When a rule does nothing

| What you see | What to do |
| --- | --- |
| The page **Rules** says that the bundle cannot be read | the folder was moved or deleted. Choose it again or remove it |
| It says that the bundle holds no rule that can be applied | look under **Rules that are not applied** for the reason. If nothing stands there, check the type of your pages |
| It says that the rules of bundles are switched off | follow its link and switch on the extension for rules |
| The rule is listed, without a number of pages | every page follows it, or `for` fits none. [How a rule page is read](how-a-rule-page-is-read.md#when-a-rule-finds-nothing) helps |
