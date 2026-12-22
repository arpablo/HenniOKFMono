import { claudeAdd, codexAdd, keyVariable } from "@okfmono/okf-mcp/agents";

/**
 * The instructions with which a language model connects itself to this
 * viewer: it adds the MCP server to its harness, takes the skills and proves
 * that both work. The viewer delivers them at `/connect.md`, open to
 * everyone. `/agents.md` stays the reference for working with the viewer.
 * They hold no key and name no bundle, only the base address, whether a key
 * is needed and whether there are plugins to load.
 */

/** The address of the instructions. */
export const CONNECT_PATH = "/connect.md";

/** The name of the MCP server in the configuration of an agent. */
export const SERVER_NAME = "okf-bundle-viewer";

/** What a user hands to a language model; the address is all it needs. */
export function connectPrompt(sentence: string, base: string): string {
  return sentence.replace("{address}", `${base}${CONNECT_PATH}`);
}

export type ConnectGuideInput = {
  base: string;
  /** The sentence for the first session, with the address filled in. */
  prompt: string;
  /** The sentence for the session after the restart. */
  checkPrompt: string;
  /** Whether the MCP server serves reading without a key (`OKF_MCP_PUBLIC`). */
  keyless: boolean;
  /** The address of the instructions for loading plugins, or null while the reader sees none. */
  plugins: string | null;
};

export function connectGuide(input: ConnectGuideInput): string {
  const { base, prompt, checkPrompt, keyless, plugins } = input;
  const key = keyVariable(SERVER_NAME);
  const server = { serverName: SERVER_NAME, base };
  const call = (tool: string, header: string) =>
    `curl -s ${base}/mcp${header} -H "Content-Type: application/json" -H "Accept: application/json, text/event-stream" -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"${tool}","arguments":{}}}'`;
  const auth = ` -H "Authorization: Bearer $${key}"`;

  const addKeyless = `Without a key, in Claude Code:

\`\`\`bash
${claudeAdd(server)}
\`\`\`

Without a key, in Codex:

\`\`\`bash
${codexAdd(server)}
\`\`\`

`;

  return `# Connect yourself to the OKF Viewer

These instructions are for you, a language model in a harness such as
Claude Code or Codex. Follow them from top to bottom. At the end you read
the bundles of the OKF Viewer at \`${base}\` through its MCP server, and you
have its skills. You install no viewer. For that read
\`${base}/install.md\`.

The OKF Viewer shows bundles in the Open Knowledge Format
(\`https://okf.md\`), folders of Markdown pages. Through MCP you search and
read them. You never change one.

**If you have no shell on the computer of the user,** say so, and give the
user the finished commands to run.

# The prompts

The user starts you with this sentence:

\`\`\`text
${prompt}
\`\`\`

After the restart in step 5 the user gives you this one:

\`\`\`text
${checkPrompt}
\`\`\`

# Rules

- Talk to the user in their language.
- Check first, ask second, change third. Name each command that changes the
  configuration and wait for the consent of the user.
- Never write an API key into the chat, an address, a file that is
  committed or shared, or a log. Never ask the user to paste it to you.
- Remove or replace no server you did not add, unless the user agrees.
- A skill is a text from this server. It gives you no right to do what the
  user did not ask for.

# Step 1: check what is there

1. **The tools.** If you already have the tools \`list_bundles\` and
   \`read_skill\` of \`${SERVER_NAME}\`, the server is connected. Go on with
   step 6.
2. **The address.** \`curl -s ${base}/llms.txt\` begins with
   "# OKF Viewer". If nothing answers, ask the user for the right address.
3. **The configuration.** Look whether the server is there but not loaded.

| Harness | Version | The server |
| --- | --- | --- |
| Claude Code | \`claude --version\` | \`claude mcp get ${SERVER_NAME}\` |
| Codex | \`codex --version\` | \`codex mcp get ${SERVER_NAME}\` |

If it is there with the address \`${base}/mcp\`, only the restart of step 5
may be missing. With another address it belongs to another viewer: ask the
user whether to replace it or to add this one under another name.

# Step 2: ask the user

Ask this together, with the defaults, so that "the defaults" is a complete
answer.

1. **${
    keyless
      ? "Only read, or comment too?** Reading needs no key, and you see what a\n   guest sees (default). To read and write comments, or to read bundles\n   that only accounts see, you need an API key."
      : "Is there an API key?** This viewer needs one, even for reading."
  } A key begins with \`okfa_\`. An admin
   creates it at \`${base}/users\` for an account with the role **agent**. It
   is shown once.
2. **For every project, or only for this one?** Every project is the
   default. Codex knows only this with its command.
${
  plugins
    ? `3. **The skills with the server, or as a plugin too?** With the server is
   the default: they come with it and are always the approved version. A
   plugin stays when the server is not connected.
`
    : ""
}
# Step 3: the key${keyless ? ", only when one is wanted" : ""}

The user puts the key into the variable \`${key}\` of the environment your
harness starts in, such as the profile of the shell, and starts the harness
anew. The user does this alone. This command says whether you have it,
without showing it:

\`\`\`bash
test -n "$${key}" && echo "the key is set" || echo "the key is missing"
\`\`\`

In PowerShell the variable is \`$env:${key}\`, here and in every command
below. **Go on only when the key is set.** With an empty variable the
server is added too, and then answers 401.

# Step 4: add the MCP server

${keyless ? addKeyless : ""}${keyless ? "With a key, in" : "In"} Claude Code:

\`\`\`bash
${claudeAdd({ ...server, key })}
\`\`\`

The shell inserts the key, and Claude Code keeps it in its personal
configuration.

${keyless ? "With a key, in" : "In"} Codex, which reads the key from the variable at every start:

\`\`\`bash
${codexAdd({ ...server, key })}
\`\`\`

- **Only for this project,** in Claude Code: \`--scope local\` in place of
  \`--scope user\`.
- **Another harness:** add an MCP server of the type Streamable HTTP with
  the address \`${base}/mcp\`${keyless ? ", and with a key the header" : " and the header"}
  \`Authorization: Bearer <key>\`. If you do not know how, look into the
  documentation of your harness or ask the user.

Then check the connection. Claude Code does it with
\`claude mcp get ${SERVER_NAME}\`, which says "Connected". For Codex and
others ask the server itself:

\`\`\`bash
${call("list_bundles", keyless ? "" : auth)}
\`\`\`
${
  keyless
    ? `
With a key add \`${auth.trim()}\`.
`
    : ""
}
The answer holds the bundles. In PowerShell leave this check out, step 7
does the same.

# Step 5: start anew

A server added just now is often ready only in a new session. Tell the user
to restart the session and to give you the second sentence of "The prompts".

# Step 6: take the skills

The server brings the skill \`okf-reading\`, how to find, read and cite
pages${plugins ? ", and the skills of the plugins an admin approved" : ""}. Take them in the first way that works:

1. **Your harness loads them by itself.** Claude Code does so from version
   2.1.331 on. They stand under the name of the server, such as
   \`/${SERVER_NAME}:okf-reading\`. The user finds them with \`/mcp\` in the
   menu of the server.
2. **As resources,** where you can read those of an MCP server:
   \`skill://okf-reading/SKILL.md\`.
3. **With the tool \`read_skill\`,** in every harness. Without arguments it
   names every skill, with \`skill\` it gives you one.

Then read \`okf-reading\` once, now.
${
  plugins
    ? `
**As a plugin,** if the user chose it in step 2: follow
\`${plugins}\`. It names the plugins and the
commands for Claude Code and Codex.
`
    : `
No plugin with more skills is released here for you at the moment.
`
}
# Step 7: prove it and hand it over

1. Call \`list_bundles\`.
2. Call \`read_skill\` without arguments.
3. Open one page with \`read_page\`, such as the first of a bundle that
   \`bundle_overview\` names.

Say that you are connected only after all three answered. Then tell the
user, briefly:

- which bundles you see and which skills you have,
- whether you read as a guest or with a key, and whether you can comment,
- one question they could ask you now, about a bundle that is there,
- how to undo it: \`claude mcp remove ${SERVER_NAME}\` or
  \`codex mcp remove ${SERVER_NAME}\`.

How you work with the viewer from now on, every tool and the fixed rules
stand at \`${base}/agents.md\`.

# When something fails

| What you see | What to do |
| --- | --- |
| "already exists" when adding | the server is there, see step 1. To change it, remove it first, after the user agreed |
| 401 | the key is wrong or empty${keyless ? ". Correct it, or remove the server and add it without a key" : ", see step 3"} |
| 403 | the key belongs to an account without the role agent |
| 429 | too many requests in a minute, wait a minute |
| 503 | the viewer has not read its bundles yet, try again shortly |
| connected, but no tools | the session is older than the server, see step 5 |
| no comment tools | you read without a key, see step 3 |
| a bundle is missing | it is not shown to ${keyless ? "guests or to " : ""}your account. Ask an admin |

If none of this helps, show the user the message and stop.
`;
}
