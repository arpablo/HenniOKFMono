import { DEFAULT_STYLE } from "@okfmono/okf-styles/style";
import { SHIPPED_LAYOUTS } from "./shipped-layouts";

/**
 * The instructions with which a language model installs the OKF Viewer on
 * the computer of its user: what it checks first, what it asks, the
 * commands, the settings and how it proves that the viewer runs. The
 * viewer delivers them at `/install.md`, open to everyone. They hold no
 * data of the instance, only its base address. The extras of the
 * questions are those the admin can switch, which a test checks.
 */

/** The layouts besides the default, which the user may choose instead. */
const OTHER_LAYOUTS = SHIPPED_LAYOUTS.filter((layout) => layout.id !== DEFAULT_STYLE);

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
- Never ask for a password, a token or an API key in the chat, and never
  show one. You write its line into the settings file without the value,
  and the user fills it in there. The setup token you generate in step 4.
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

The user need not know any setting. So:

- **Ask about what they want to do, in everyday words.** Name no variable,
  no file and no technical term, unless they use it first. The names in the
  third column of step 4 are for you.
- **Begin with the choice** "Shall I take the usual settings, or shall we go
  through them? It is about ten short questions." With the usual settings
  ask only questions 1 and 2.
- **Ask in small groups**, as below, at most four questions at once. If your
  harness has a tool for questions with options, use it. Name the default
  first and say what it means for them.
- **Leave out what an earlier answer settles.** Question 5 is only for a
  viewer that other people use.
- If the user is unsure, take the default and say that it can be changed
  later.

## What and where

1. **"Where shall I put the viewer?"** Default: the folder \`okf-viewer\` in
   the home folder.
2. **"What should it show?"**
   - the examples and the documentation of the viewer (default),
   - bundles of their own: a folder with one bundle, a folder of several
     bundles, or a zip file. Ask for the path.
3. **"Do you also want to show bundles from a private place on GitHub or
   another Git server, one that needs a login?"** Default: no. Public ones
   need no preparation. The admin adds both in the browser later.

## Who uses it

4. **"Do you open the viewer only on this computer, or also on your phone,
   your tablet or other computers at home?"** Default: only on this computer.
   Signing in works on another device only when you prepare it here.
5. **"Will other people have an account? Then the viewer can send e-mail, so
   that they can choose a new password themselves."** Default: no, the admin
   creates the accounts and sets a new password. If yes, ask as well:
   - "From which mailbox should it send?" You need its address and the name
     and port of its mail server, which you can look up for a known provider.
   - "Who may create an account? Only you, anyone after you agreed, or
     anyone?" Default: only the admin.
   - After "anyone after you agreed": "Which address should hear that
     somebody is waiting?"
6. **"When a new bundle comes in, may everybody who reaches the viewer read
   it at once, or do you want to look at it first?"** Default: everybody.

## What it can do

7. **"Which of these extras do you want?"** All are on by default
   but the last three. The admin can switch each one later in the browser. Read out the second
   column, not the name.

   | Name | What it brings |
   | --- | --- |
   | \`maps\` | reading paths through a bundle, beside its folders |
   | \`skills\` | the skills of a bundle as plugins for Claude Code and Codex, after an admin approved them |
   | \`hazards\` | safety messages as coloured boxes on every page they belong to |
   | \`embeds\` | a text written once and shown on several pages |
   | \`vocabulary\` | a bundle may say what its types and tags mean and which other names they have. One bundle can do so for the whole library |
   | \`rules\` | a bundle may say what its pages need, such as a source on every recipe. The findings of the bundle name what is missing |
   | \`scp\` | pages with a lasting id, with their copies, translations and revisions (OKF Structured Concept Profile) |
   | \`ratings\` | one to five stars on every page, and a list of the own favorites |
   | \`related\` | up to three pages close in meaning below a page, only together with the search by meaning of question 8 |
   | \`svg-images\` | the photo inside an SVG drawing also when the file is opened on its own. Off is stricter, for bundles from people you do not know |
   | \`reader\` | a whole map as one text whose concepts open and close in place. It needs \`maps\` |
   | \`ebook\` | the reader offers a whole map as an e-book (EPUB) to download. It needs \`reader\` |
   | \`pdf\` | the reader lays a whole map out in pages, to print or to save as a PDF. It needs \`reader\` |
   | \`bundle-layout\` | a bundle may name the look it is shown in, in place of the one you choose in question 10 |
   | \`page-turn\` | the page turns like the leaf of a book with previous and next, and a concept in the reader unfolds |
   | \`declared-version\` | each bundle is checked against the version of OKF it declares, not always against 0.3. Off by default |
   | \`older-versions\` | the page with the findings of a bundle also says what a program that knows only OKF 0.1 or 0.2 would find. Off by default |
   | \`web-images\` | images in a text that lie on other servers, which then learn the IP address of each reader. Off by default |

8. **"Should the search also find pages that say the same in other words or
   in another language?"** Default: no. It fetches a model of about 135 MB
   once from \`huggingface.co\`, runs on this computer and needs about 1.3 GB
   of memory while it starts.
9. **"May AI programs such as Claude Code read in the viewer without a key?"**
   Default: no, each one gets a key from the admin. Without a key it reads
   only what a visitor without an account sees. With a key it can also read
   and write comments.
10. **"Which look do you like?"**
${SHIPPED_LAYOUTS.map((layout) => `    - ${layout.name}. ${layout.description.en}`).join("\n")}

    The admin can change it later and make a look of their own.

## Before you go on

Repeat the answers in a short list in the words of the user, the defaults
included, and ask whether that is right. Only then go on with step 3.

These features need no question. They are always there: folders, search,
tags, types, graph, trust badges, findings, comments, accounts with passkeys, and the interface in English and German. Git sources, folders,
and whether guests read comments or choose a look are set in the browser
later.

If the viewer should be reachable from the internet, use Docker on a server
and follow \`manuals/okf-viewer-documentation/installing/server.md\` of the
repository instead.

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
installation, one \`NAME=value\` per line. Git ignores it. Build it from the
answers:

- Write only the lines of answers that differ from the default. With the
  usual settings the file holds nothing but the setup token.
- Put a comment above each line that says in the language of the user what
  it does, so that they understand the file later. A comment has a line of
  its own and begins with \`#\`.
- Put a value with a space, \`#\` or \`$\` in single quotes.
- If the file exists already, keep its lines and change only what the user
  answered anew.

| Question | Answer | Line |
| --- | --- | --- |
| 3 | bundles from a private Git server | \`OKF_SOURCE_HANDBOOK=\` without a value, one line for each repository, with a name of your choice in capital letters after \`OKF_SOURCE_\` |
| 4 | other devices too | \`OKF_TRUSTED_ORIGINS=http://<address>:3382\` with the address of this computer in the network, several separated by commas |
| 5 | e-mail | \`OKF_SMTP_HOST\`, \`OKF_SMTP_PORT\` (465 or 587), \`OKF_SMTP_USER\`, \`OKF_MAIL_FROM='OKF Viewer <name@example.org>'\`, and \`OKF_SMTP_PASSWORD=\` without a value |
| 5 | anyone after the admin agreed | \`OKF_SIGN_UP=approval\`, and \`OKF_MAIL_NOTIFY\` with the address that hears of it |
| 5 | anyone | \`OKF_SIGN_UP=open\` |
| 6 | look at new bundles first | \`OKF_VISIBILITY_STRICT=true\` |
| 7 | only some extras | \`OKF_EXTENSIONS=maps,hazards\` with the names from question 7, or \`OKF_EXTENSIONS=none\` |
| 8 | search by meaning | \`OKF_EMBEDDING_MODEL=multilingual-e5-small\` |
| 9 | AI programs without a key | \`OKF_MCP_PUBLIC=true\` |
${OTHER_LAYOUTS.map((layout) => `| 10 | ${layout.name} | \`OKF_STYLE=${layout.id}\` |`).join("\n")}
| step 1 | another port, such as 3383 | \`PORT=3383\` and \`OKF_URL=http://localhost:3383\` |

**The address for question 4** is the IP address of this computer, from
\`ipconfig getifaddr en0\` on macOS, \`hostname -I\` on Linux and \`ipconfig\` on
Windows. On a Mac add the name from \`scutil --get LocalHostName\` with
\`.local\` as a second address. It stays when the router gives the computer
another IP address.

**E-mail together with other devices:** the links in the messages lead to
\`OKF_URL\`, which is \`localhost\` by default and opens on this computer only.
Set \`OKF_URL\` to the address of question 4 then, and
\`OKF_TRUSTED_ORIGINS=http://localhost:3382\` in addition. Passkeys do not work
at an \`http\` address in the network. Tell the user, they sign in with the
password there.

A finished file can look like this, here for a family that reads on the phone
too:

\`\`\`bash
# Signing in also works on other devices at home, at this address.
OKF_TRUSTED_ORIGINS=http://192.168.1.20:3382
# New bundles are seen by the admins only, until one releases them.
OKF_VISIBILITY_STRICT=true
# The look at the start: ${OTHER_LAYOUTS[0].name}.
OKF_STYLE=${OTHER_LAYOUTS[0].id}
\`\`\`

**The setup token.** This command adds it without showing it and lets only
the user read the file. Run it in the folder of the installation, once, after
you wrote the other lines.

\`\`\`bash
node -e "const fs = require('node:fs'), f = 'apps/bundle-viewer/.env.local'; fs.appendFileSync(f, '\\nOKF_SETUP_TOKEN=' + require('node:crypto').randomBytes(18).toString('base64url') + '\\n'); fs.chmodSync(f, 0o600)"
\`\`\`

**Passwords and tokens.** If you wrote a line without a value, open the file
for the user, or name its path, and ask them to put the value after the \`=\`
and to save. A password with special characters goes in single quotes. For
Gmail it is an app password. A token for a Git server needs read access
only. Wait until they are done. This command names the lines that are still
empty and shows no value:

\`\`\`bash
node -e "for (const l of require('node:fs').readFileSync('apps/bundle-viewer/.env.local', 'utf8').split(/\\r?\\n/)) if (/^[A-Z_0-9]+=\\s*$/.test(l)) console.log(l)"
\`\`\`

**More settings,** which you do not ask about. Use one only when the user
brings it up:

| Wish | Line |
| --- | --- |
| see changes to the files sooner or later than after a minute | \`OKF_REFRESH_SECONDS=10\`, at least 5 |
| keep accounts, comments and settings in another folder | \`OKF_DATA=<absolute path>\` |
| another model for question 8 | \`OKF_EMBEDDING_MODEL=snowflake-arctic-embed-m-v2.0\` (328 MB) or \`OKF_EMBEDDING_MODEL=bge-m3\` (587 MB) |
| the computer may not fetch the model of question 8 itself | \`OKF_EMBEDDING_DOWNLOAD=false\`, and the files as the documentation says |
| a script tells the viewer to read the bundles again | \`OKF_SYNC_TOKEN=\`, a random word like the setup token |
| a check against bots in front of signing up | \`OKF_CAPTCHA\`, \`OKF_CAPTCHA_SITE_KEY\` and \`OKF_CAPTCHA_SECRET=\` |
| other limits per minute, such as for busy agents | \`OKF_MCP_LIMIT\` and the other limits |

\`manuals/okf-viewer-documentation/reference/settings.md\` in the
installation describes every one.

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
3. Which features are on, as they answered, and that the answers stand with
   an explanation in \`apps/bundle-viewer/.env.local\`.
4. How to stop and start it again, with the exact command and folder. It
   does not start by itself after a restart of the computer.
5. **Other devices.** After "other devices too" name the address of step 4
   to open there. If it does not answer, a firewall on this computer blocks
   it. After "only on this computer" say that others in the same network may
   still be able to read at the address the start names after "Network".
6. After an answer with a private Git server: where to add it, under
   Settings and Sources, and the name of its line for the field of the token.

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
\`OKF_LIBRARY=/app/examples/library.json\`. Docker takes every value as it
stands, so write it without quotes there. For other devices use port 3000 in
their address, and \`-p 3000:3000\` in the command.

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
| on another device the page opens, but buttons do nothing or signing in fails | the address in the browser is missing in \`OKF_TRUSTED_ORIGINS\`, or the computer got a new one, see step 4. Start again after the change |
| no e-mail arrives | a line of the mail server is missing or wrong. The output of the viewer names the error |

More in the documentation of the viewer, in the folder
\`manuals/okf-viewer-documentation\` of the installation. If none of this
helps, show the user the message and stop.
`;
}
