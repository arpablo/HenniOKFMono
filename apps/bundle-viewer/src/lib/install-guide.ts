/**
 * The instructions with which a language model installs the OKF Viewer on
 * the computer of its user: what it checks first, what it asks, the
 * commands, the settings and how it proves that the viewer runs. The
 * viewer delivers them at `/install.md`, open to everyone. They hold no
 * data of the instance, only its base address. The extensions of the
 * questions are those of the register, which a test checks.
 */

/** The address of the instructions. */
export const INSTALL_PATH = "/install.md";

/** Where the code lies; public, so a clone needs no login. */
export const REPOSITORY = "https://github.com/arpablo/HenniOKFMono.git";

/** The releases, whose images carry their version as tag. */
export const RELEASES = "https://github.com/arpablo/HenniOKFMono/releases";

/** The image `.github/workflows/image.yml` publishes, for x64 only; a release also has one for arm64. */
export const IMAGE = "ghcr.io/arpablo/okf-bundle-viewer:latest";

/** What a user hands to a language model; the address is all it needs. */
export function installPrompt(sentence: string, base: string): string {
  return sentence.replace("{address}", `${base}${INSTALL_PATH}`);
}

export function installGuide(base: string): string {
  return `# Install the OKF Viewer on this computer

These instructions are for you, a language model with a shell on the
computer of your user, such as Claude Code or Codex. Follow them from top to
bottom. They come from the OKF Viewer at \`${base}\`. You install a new,
separate viewer on the computer of the user and change nothing at
\`${base}\`.

The OKF Viewer is a web application that shows bundles in the Open
Knowledge Format (\`https://okf.md\`), folders of Markdown pages, as a
website. \`${base}/welcome\` describes its features.

**If you have no shell on that computer,** say so. Then ask the questions of
step 2 anyway and give the user the finished commands to run.

# Rules

- Talk to the user in their language.
- Check first, ask second, install third. Change nothing before the user
  answered the questions of step 2.
- Ask before you install or update a program such as Node.js or Git, and
  before anything that needs administrator rights.
- Never write a password, a token or an API key into the chat. The setup
  token stays in the settings file, and you tell the user where it stands.
- Never delete or overwrite a folder you did not create.
- When a step fails, show the message and look at "When something fails"
  before you try anything else.

# Step 1: check the requirements

Run these checks and show the user the result as a short table.

| What | Check | Needed |
| --- | --- | --- |
| Node.js | \`node --version\` | 22 or newer |
| npm | \`npm --version\` | comes with Node.js |
| Git | \`git --version\` | any current version |
| Free disk space | \`df -h .\`, on Windows \`Get-PSDrive C\` | about 3 GB |
| Port 3382 | \`curl -sI http://localhost:3382\` | no answer, so the port is free |
| An earlier installation | the folder \`okf-viewer\` where you would install | does not exist |

- **Node.js is missing or too old:** offer the way that fits the computer,
  such as \`brew install node\`, \`winget install OpenJS.NodeJS.LTS\`, the
  version manager the user already has, or \`https://nodejs.org\`. Wait for
  the consent.
- **Port 3382 answers:** find out what runs there. If it is an OKF Viewer
  (\`curl -s http://localhost:3382/llms.txt\` begins with "# OKF Viewer"),
  ask whether to keep it. For another program choose a free port, such as
  3383, and set it in step 4.
- **The folder exists already:** ask whether to update it ("Later") or to
  install into another folder.

**On Windows** use PowerShell, and replace in every command of this page:

- \`curl\` with \`curl.exe\`, and \`/dev/null\` with \`NUL\`,
- \`npm\` with \`npm.cmd\` when PowerShell refuses to run scripts.

# Step 2: ask the user

Ask all of this together, with the defaults, so that "the defaults" is a
complete answer. If your harness has a tool for questions with options, use
it.

1. **Where?** The folder of the installation. Default: \`okf-viewer\` in the
   home folder.
2. **What should it show?**
   - the examples and the documentation of the viewer (default),
   - bundles of their own: a folder with one bundle, a folder of several
     bundles, or a zip file. Ask for the path.
3. **Which extensions?** All five are on by default. The admin can switch
   each one later in the browser.

   | Name | What it brings |
   | --- | --- |
   | \`maps\` | reading paths through a bundle, beside its folders |
   | \`skills\` | the skills of a bundle as plugins for Claude Code and Codex, after an admin approved them |
   | \`hazards\` | safety messages as coloured boxes on every page they belong to |
   | \`embeds\` | a text written once and shown on several pages |
   | \`scp\` | pages with a lasting id, with their copies, translations and revisions (OKF Structured Concept Profile) |

4. **Semantic search?** Off by default. Agents and readers then also find
   pages that mean the same in other words or in another language. It
   fetches a model of about 135 MB once from \`huggingface.co\`, runs on this
   computer and needs about 1.3 GB of memory while it starts.
5. **May agents read over MCP without a key?** Off by default, so an agent
   needs the API key of an agent account. Without a key an agent only reads
   what a guest sees. With a key it can also read and write comments.
6. **Who sees a new bundle?** Everyone who reaches the viewer (default), or
   only the admins until one of them releases it.
7. **Which look?** \`okf\`, light and technical (default), \`playful\`,
   called Playground, with round cards and illustrations, or \`rhino\`,
   with parchment, dark stages and a hippo in a top hat. The admin can
   change it later and make a look of their own.

These features need no question. They are always there: folders, search,
tags, types, graph, trust badges, findings, comments, ratings, accounts with
passkeys, and the interface in English and German. Git sources, folders,
and whether guests read comments or choose a look are set in the browser
later.

E-mail, signing up and a captcha matter only for a viewer other people use.
If the user asks for that, or wants to serve the viewer to others, use
Docker on a server and follow \`INSTALL.md\` of the repository instead.

# Step 3: fetch and install

Replace \`<folder>\` with the answer to question 1.

\`\`\`bash
git clone ${REPOSITORY} "<folder>"
cd "<folder>"
npm ci
\`\`\`

\`npm ci\` takes a few minutes. Use it and not \`npm install\`. It needs no
compiler on Windows, macOS and Linux with an x64 or ARM processor.

# Step 4: write the settings

The settings stand in the file \`apps/bundle-viewer/.env.local\` of the
installation, one per line. Git ignores it. Write only the lines that
differ from the default, and always the setup token.

| Answer | Line |
| --- | --- |
| only some extensions | \`OKF_EXTENSIONS=maps,hazards\` with the names from question 3, or \`OKF_EXTENSIONS=none\` |
| semantic search on | \`OKF_EMBEDDING_MODEL=multilingual-e5-small\` |
| agents read without a key | \`OKF_MCP_PUBLIC=true\` |
| new bundles only for admins | \`OKF_VISIBILITY_STRICT=true\` |
| the look Playground or Rhino | \`OKF_STYLE=playful\` or \`OKF_STYLE=rhino\` |
| another port, such as 3383 | \`PORT=3383\` and \`OKF_URL=http://localhost:3383\` |

This command adds the setup token without showing it. Run it in the folder
of the installation, once.

\`\`\`bash
node -e "require('node:fs').appendFileSync('apps/bundle-viewer/.env.local', '\\nOKF_SETUP_TOKEN=' + require('node:crypto').randomBytes(18).toString('base64url') + '\\n', { mode: 0o600 })"
\`\`\`

\`OKF_EXTENSIONS\` and \`OKF_STYLE\` apply until the admin chooses in the
browser. After that the choice of the admin counts.

# Step 5: start

In the folder of the installation, as a process that keeps running when your
command returns:

| Answer to question 2 | Command |
| --- | --- |
| the examples | \`npm run viewer\` |
| bundles of their own | \`npm run viewer -- "<path>"\` |

Always start it with the same path. Another path fills the library anew, and
the sources and folders the admin set are then kept only in
\`library.previous.json\`.

# Step 6: check that it works

Wait until the first line answers. The first page takes longer, because it
is built then. Use the port of step 4.

\`\`\`bash
curl -s http://localhost:3382/llms.txt
curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:3382/
curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:3382/sign-in
\`\`\`

The first answer begins with "# OKF Viewer", the other two are 200. Say that
the installation succeeded only after you saw this.

# Step 7: hand it over

Tell the user, briefly:

1. The address, \`http://localhost:3382\`.
2. **The first admin.** Open \`http://localhost:3382/sign-in\` and create it
   with the setup token. It stands in \`apps/bundle-viewer/.env.local\` after
   \`OKF_SETUP_TOKEN=\`. The user does this alone, because it needs a
   password. The token has no use once the account exists.
3. Which features are on, as they answered.
4. How to stop and start it again, with the exact command and folder. It
   does not start by itself after a restart of the computer.
5. Other devices in the same network may reach the viewer as well, at the
   address the start names after "Network". A firewall can prevent that.

Then offer to connect yourself to the new viewer over MCP. The instructions
stand at \`http://localhost:3382/agents.md\`. With \`OKF_MCP_PUBLIC=true\` you
need no key, and you leave out the header \`Authorization\`.

# Later

- **Stop:** end the process you started, or Ctrl+C in its terminal.
- **Change a setting:** edit \`apps/bundle-viewer/.env.local\` and start
  again.
- **Update:** stop the viewer, run \`git pull\` and \`npm ci\` in the folder,
  and start again. Accounts, comments and settings stay.
- **Back up:** everything the viewer keeps lies in
  \`apps/bundle-viewer/.data\`. Copy that folder while the viewer is stopped.
- **Remove:** stop the viewer and delete the folder of the installation,
  after the user agreed. It also holds the accounts and comments.

# With Docker instead

If the user prefers Docker, one command replaces steps 3 to 5. The image
\`latest\` is for x64 only. For an ARM processor, such as Apple silicon, put
the version of a release in place of \`latest\`, such as \`0.1.0\`.
\`${RELEASES}\` lists them. If it lists none, use the
way above. Write the settings of step 4 into a
file \`okf-viewer.env\`, the setup token with the same command and this file
name, together with \`OKF_URL=http://localhost:3000\` and
\`OKF_LIBRARY=/app/examples/library.json\`.

\`\`\`bash
docker run -d --name okf-bundle-viewer --restart unless-stopped -p 127.0.0.1:3000:3000 --env-file okf-viewer.env -v okf-data:/data ${IMAGE}
\`\`\`

For bundles of their own leave out \`OKF_LIBRARY\`, add
\`-v "<path>:/bundles:ro"\` and set \`OKF_BUNDLE=/bundles\`. The viewer then
answers at \`http://localhost:3000\`.

# When something fails

| What you see | What to do |
| --- | --- |
| \`npm ci\` names an unsupported engine | Node.js is older than 22, see step 1 |
| the start fails at \`better-sqlite3\` | no built file fits this computer, whose processor is neither x64 nor ARM with 64 bits. Install the build tools of the system, then run \`npm rebuild better-sqlite3 --ignore-scripts=false\` |
| \`EADDRINUSE\` | another program has the port, set \`PORT\` and \`OKF_URL\` in step 4 |
| "The path ... does not exist." | the path of question 2 is wrong. A relative path counts from the folder you run the command in |
| the page says that no library is configured | start with \`npm run viewer\`, not with \`next\` directly |
| a bundle is missing or looks wrong | \`http://localhost:3382/about\` names the sources and what is wrong with them |
| signing in fails at another address than \`localhost\` | open the viewer at the address of step 7 |

More in the documentation of the viewer, in the folder
\`manuals/okf-viewer-documentation\` of the installation. If none of this
helps, show the user the message and stop.
`;
}
