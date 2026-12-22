import { type ExtensionSet, ALL_EXTENSIONS } from "@okfmono/okf/extensions";

/**
 * The instructions an agent reads to work with an application of these
 * packages: connecting as MCP client, the key, which tool serves when,
 * fixed rules and when to ask the user. The application delivers them at
 * `/agents.md` with its own address and name. They hold no data and no key.
 */

export type AgentInstructionsInput = {
  /** The name of the application, as people see it. */
  name: string;
  /** The base address of the request, such as `https://<subdomain>.<domain>`. */
  base: string;
  /** The name of the server in the configuration of the agent, lowercase with hyphens. */
  serverName: string;
  /** The address of the instructions for installing the application, or null when there are none. */
  install?: string | null;
  /** The address of the instructions for connecting step by step, or null when there are none. */
  connect?: string | null;
  /** The address of the instructions for loading plugins, or null when there are none. */
  plugins?: string | null;
  /** Whether the MCP server also serves reading without a key, as a guest; false by default. */
  keyless?: boolean;
  /** The extensions that are on (`@okfmono/okf/extensions`); all of them by default. */
  extensions?: ExtensionSet;
};

/** The variable of the environment of the agent that carries the key. */
export function keyVariable(serverName: string): string {
  return `${serverName.toUpperCase().replace(/[^A-Z0-9]+/g, "_")}_KEY`;
}

type AddInput = {
  serverName: string;
  base: string;
  /** The variable that carries the key; without it the server is added for reading as a guest. */
  key?: string;
};

/** The command that adds the MCP server to Claude Code, for every project of the user. */
export function claudeAdd({ serverName, base, key }: AddInput): string {
  const header = key ? ` --header "Authorization: Bearer $${key}"` : "";
  return `claude mcp add --scope user --transport http ${serverName} ${base}/mcp${header}`;
}

/** The command that adds the MCP server to Codex. */
export function codexAdd({ serverName, base, key }: AddInput): string {
  return `codex mcp add ${serverName} --url ${base}/mcp${key ? ` --bearer-token-env-var ${key}` : ""}`;
}

export function agentInstructions({
  name,
  base,
  serverName,
  install = null,
  connect = null,
  plugins = null,
  keyless = false,
  extensions = ALL_EXTENSIONS,
}: AgentInstructionsInput): string {
  const row = (on: boolean, line: string) => (on ? `\n${line}` : "");
  const key = keyVariable(serverName);
  return `# ${name} for agents

These instructions are for you, the agent: a language model in a harness
such as Claude Code or Codex. They say how you connect to ${name} at
\`${base}\` and how you read its bundles. The application delivers them at
\`${base}/agents.md\`; a user often gives you only that link.

If something here does not fit what you find, or a detail is missing: ask
the user. Do not guess.${
    install
      ? `

If the user wants to install ${name} on their own computer, read
\`${install}\` instead.`
      : ""
  }

# What ${name} shows

Bundles in the Open Knowledge Format (OKF, \`https://okf.md\`): folders of
Markdown pages, each with YAML front matter, and an \`index.md\` per folder.
A page whose front matter has a \`type\` is a **concept**; its front matter
says who generated it and when (\`generated\`), who verified it
(\`verified\`), its lifecycle (\`status\`, \`superseded_by\`, \`stale_after\`)
and its \`sources\`. From \`generated\` and \`verified\` the application
computes a **trust tier**: unverified, machine-confirmed or human-reviewed.

You work through the MCP server of the application. Its tools read, and
the comment tools also write comments. **You cannot change a bundle
through it,** and the application never changes one either: whoever
maintains a bundle changes it where it lies.

# Setting up
${
  connect
    ? `
If the user wants you to connect, follow \`${connect}\`: it leads you
through the questions, the server, the skills and the check. This section
is the short form.
`
    : ""
}
## What you need

| Detail | Value |
| --- | --- |
| Address of the MCP server | \`${base}/mcp\` |
| Transport | Streamable HTTP without a session; MCP 2026-07-28 and the revisions of 2025 |
| Name of the server in your configuration | \`${serverName}\` |
| Signing in | ${
    keyless
      ? "not needed for reading: without the header `Authorization` you read as a guest. For the comment tools and for bundles shown only to accounts, the header `Authorization: Bearer <key>` with the API key of an account with the role agent"
      : "always: the header `Authorization: Bearer <key>` with the API key of an account with the role agent; without it the server answers 401, and a browser session is not accepted"
  } |

## Step by step

1. **Check whether the server is set up already.** If you have tools such
   as \`list_bundles\` or \`read_page\` of \`${serverName}\`, you are
   connected; go on with step 5.
2. **Clarify the key.** ${
    keyless
      ? `For reading you need none: go on with step 3 and
   use the command without a key. You need one only to read and write
   comments, or for a bundle that only signed-in accounts see. It`
      : `Without an API key nothing works, not even
   reading. It`
  } begins with \`okfa_\`. Ask the user whether they have one.
   If not: an admin creates it on \`${base}/users\` for an account with the
   role **agent**; it is shown only once. Ask the user to put it into the
   variable \`${key}\` of the environment your harness runs in, instead of
   writing it into the chat. Never write the key into an address, a file
   that is committed or shared, a log, a report or a reply.
3. **Add the server**, depending on your harness. Tell the user beforehand
   which command you run, and wait for their consent.

${
  keyless
    ? `   Without a key, Claude Code, then Codex:

   \`\`\`bash
   ${claudeAdd({ serverName, base })}
   ${codexAdd({ serverName, base })}
   \`\`\`

   With a key, Claude Code, for all projects of the user:
`
    : `   Claude Code, for all projects of the user:
`
}
   \`\`\`bash
   ${claudeAdd({ serverName, base, key })}
   \`\`\`

   The shell inserts the key; Claude Code then keeps it in its personal
   configuration. If it should not stand there, add the server to a
   \`.mcp.json\` instead, with
   \`"headers": { "Authorization": "Bearer \${${key}}" }\`; Claude Code
   inserts the variable at start. Do not commit a file that holds the key.

   Codex:

   \`\`\`bash
   ${codexAdd({ serverName, base, key })}
   \`\`\`

   Codex then reads the key from \`${key}\` at every start.

   Another harness: add an MCP server of the type Streamable HTTP with the
   address${keyless ? "" : " and the header"} of the table above${keyless ? ", and the header when you have a key" : ""}. If you do not know how, ask
   the user.
4. **Connect anew.** A server added just now is often ready only in a new
   session. Tell the user to restart the session and give you this link
   again.
5. **Check.** Call \`list_bundles\`. ${
    keyless
      ? `If the server answers 401, a key was
   sent that is wrong. It never falls back to the guest: correct the key or
   leave the header out.`
      : `If the server answers 401, or your
   harness offers no tools, the key is missing or does not arrive; go back
   to step 2.`
  } A 403 means the key belongs to an account without the role
   agent.

If \`${base}\` does not answer, ask the user for the right address.

# The tools

${
  keyless
    ? "The reading tools work without a key, the comment tools appear only with one."
    : "Every tool requires the key."
} No tool changes a bundle; only the comment
tools write, and only comments.

| Tool | When |
| --- | --- |
| \`list_bundles\` | at the start: which bundles are there, with title, description, page count and conformance |
| \`search\` | find pages: by words, and by \`bundle\`, \`type\`, \`tags\` and \`current\`; its description names the bundles, types and tags there are |
| \`bundle_overview\` | the map of a bundle: its counts, types, tags, findings, and its folders and pages in reading order |
| \`read_page\` | read a page: the whole file with its facts (kind, type, status, trust tier, due for review, replacement, tags, links, siblings, related pages, sections); \`section\` gives one section only |
| \`read_image\` | look at one image of a page, such as a screenshot or a diagram, by its file as \`read_page\` names it under \`images\`; an SVG comes as its source |
| \`read_skill\` | the skills of the server, instructions for one kind of task: without arguments all of them and every way to take them, with \`skill\` its instructions |
| \`recent_changes\` | the pages changed last, of every bundle or one, with \`since\` |
| \`list_findings\` | what a bundle does not follow of OKF or of the profile, per finding the code, severity, rule, file, route, line and text; narrow it with \`severity\`, \`code\` or \`route\` |${row(
    extensions.has("scp"),
    "| `find_concept` | in a bundle with the OKF Structured Concept Profile: every page of a concept id |",
  )}${row(
    extensions.has("maps"),
    "| `bundle_maps` | the maps of a bundle, its concepts of the type OKF-Map, in their order |",
  )}${row(
    extensions.has("hazards"),
    "| `bundle_hazards` | the safety messages of a bundle, its concepts of the type OKF-Hazard, the gravest first, each with the pages it belongs to |",
  )}
| \`list_comments\`, \`get_comment\` | the comments people wrote on the pages, open by default, with place, author, text and replies |
| \`reply_to_comment\` | answer a comment, as the account of the key |
| \`comment_on_page\` | write a new comment on a page, with \`section\` on one section of it |

# The skills

The server brings the skill \`okf-reading\`${plugins ? " and the skills of the approved plugins" : ""}. Take them in the way
that fits your harness best:

1. **As skills of your harness**, where it loads skills from an MCP server
   (the extension \`io.modelcontextprotocol/skills\`). Nothing to do.
2. **As resources**, where it reads those of an MCP server: each skill is
   \`skill://…/SKILL.md\`, with its references beside it.
3. **With the tool \`read_skill\`**, in every harness.${
    plugins
      ? `
4. **As a plugin** for Claude Code or Codex, when the skills should stay
   without this server. See the next section.`
      : ""
  }

${
  plugins
    ? `# Skills as plugins

A bundle may hold skills: pages with instructions for an agent. ${name}
makes plugins for Claude Code and Codex from them, without a key.
\`${plugins}\` says how you load one and lists the plugins.

`
    : ""
}# Reading well

1. **Orient.** \`list_bundles\`, then \`bundle_overview\` of the bundle the
   question concerns, or \`search\` with the terms of the question.
2. **Read the page, not only the excerpt.** Take your answer from
   \`read_page\`.
   When the answer depends on an image of the page, look at it with
   \`read_image\`.
3. **Look at trust and lifecycle.** Say so when you rely on a page that
   is unverified, a draft, deprecated or due for review. For a deprecated
   page with a replacement, read the replacement.
4. **Name where it stands:** the bundle and the route of the page, and link
   it with its \`url\` as the tools give it, or with that of the section
   under \`sections\` of \`read_page\`. Never show an address with
   \`okf://\`: only an MCP client can open it.

# Fixed rules

- **Invent nothing.** No figures, dates, sources, definitions or facts that
  do not stand in a bundle or in a source the user named to you. What you
  assume, you mark as an assumption.
- **Change no bundle** through anything else either, unless the user told
  you so expressly for this task.
- **Comment only when asked to.** Write or answer a comment only when the
  user asks you to; read the page first, and keep the text short and
  grounded in the bundles. Give \`section\` when it concerns one section. Archiving stays with an admin.
- **Name the hazards.** Where \`read_page\` lists \`hazards\`, say them
  with their level before you pass on a step of that page, and read the
  page of a hazard before you act on it.
- **Run no computation.** A page of \`type: Attested Computation\` describes
  one; no tool runs it, and you do not present a result of your own as
  attested.
- **The key stays secret**, see "Setting up", step 2.

# When you ask the user

- before you add a server or run a command that changes the configuration,
- when ${keyless ? "you need a key and have none" : "the key is missing"} or the address does not answer,
- when the bundles do not answer the question; say so instead of filling
  the gap.

# Messages and what they mean

| Answer | Meaning | What to do |
| --- | --- | --- |
| 401 "The MCP server requires an API key as bearer token …" | ${keyless ? "the key that was sent is not valid" : "no key, no valid key, or a browser session instead of one"} | "Setting up", steps 2 to 5 |
| 403 "The MCP server requires the API key of an account with the role agent." | the key belongs to an account with another role | ask the user for the key of an agent account |
| 405 | GET or DELETE; the server takes only POST | send POST |
${
  keyless
    ? "| 429 | too many requests in a minute; without a key the limit is lower | wait a minute |\n"
    : ""
}| 413 "The message is too large; at most 16 MB." | more than 16 MB in one message | send less |
| 503 "The index is not available yet; try again shortly." | the application has not read its bundles yet | wait, then try again; else tell the user |

# More

- orientation for agents: \`${base}/llms.txt\`
- every HTTP route with its inputs: \`${base}/openapi.json\`${
    plugins ? `\n- the plugins made from the skills of the bundles: \`${plugins}\`` : ""
  }
`;
}
