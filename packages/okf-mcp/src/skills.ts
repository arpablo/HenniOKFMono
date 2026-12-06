/**
 * The skills the server brings, as files of the MCP Skills extension
 * (`io.modelcontextprotocol/skills`): one folder per skill with a `SKILL.md`
 * whose front matter names it and says when to use it. They are kept here as
 * text, so that the server needs no path on the disk; an application adds its
 * own through `OkfMcpOptions.skills`.
 */

const READING = `---
name: okf-reading
description: Find, read and cite pages of OKF knowledge bundles through this server's tools, and report how far each page can be trusted. Use it whenever a question may be answered from the bundles of this server.
---

# Reading OKF bundles

The server holds bundles in the Open Knowledge Format (OKF): folders of
Markdown pages with YAML front matter. Every page has an address made of
the slug of its bundle and its route.

## Find

1. \`list_bundles\` names the bundles with title, description and page count.
2. \`search\` finds pages by words in title, description, tags and text;
   narrow it with \`bundle\`, \`type\` or \`current: true\` (no deprecated
   pages, replacements in their place).
3. \`bundle_outline\` shows the folders and pages of one bundle in order.
4. \`list_tags\` and \`pages_with_tag\` find pages by the tags of their front
   matter.

## Read

\`read_page\` returns the whole file, front matter and body, and the facts
the server computed: type, status, trust tier, whether the page is due for
review, its replacement, and the pages it links to and that link to it.
\`page_links\` returns only the links. Follow links with \`read_page\` on the
route they name, never by guessing a route.

## Report

- Cite every statement with its bundle and route.
- Say the trust tier in the words the server gives: \`human-reviewed\`,
  \`human-authored\`, \`machine-generated\` or \`unverified\`. Do not call a
  page "true", "correct", "approved" or "attested".
- A page whose status is \`deprecated\` is outdated: say so, and name its
  replacement when \`read_page\` gives one.
- A page that is due for review may be outdated: say so.
- A \`draft\` is not final.
- When the bundles do not answer the question, say that, instead of filling
  the gap.

The server only reads. It changes no bundle and cannot comment.
`;

/** The files of the skills the package brings, by their path below the root of the skills. */
export const OKF_SKILLS: Readonly<Record<string, string>> = {
  "okf-reading/SKILL.md": READING,
};
