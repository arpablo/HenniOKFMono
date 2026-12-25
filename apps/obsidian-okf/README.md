# Obsidian to OKF

Turns a vault of [Obsidian](https://obsidian.md) into one OKF bundle for the
OKF Viewer. It is also the example of a converter on the package
`@okfmono/okf-producer`.

It needs Node.js 22.18 or newer and `npm ci` in the root of this repository.

## Three commands

**As a web service.** The viewer asks it for changes.

```bash
npm run obsidian -- serve --source <vault>
```

An admin adds the address it prints under **Sources**, **New web service**.
Beyond your own computer the service needs `--host` and a token in
`OKF_PRODUCER_TOKEN`.

**Into a folder or a Git repository.** It runs once and ends. The viewer
reads the target as a usual source.

```bash
npm run obsidian -- publish --source <vault> --target <repository> --path bundles/notes
```

The folder of `--path` belongs to the converter alone. It makes a commit only
when something changed and never forces a push. The token for a private
target stands in `OKF_PRODUCER_TARGET_TOKEN`, the one for a private source
in `OKF_PRODUCER_SOURCE_TOKEN`.

**Lasting ids.** Comments and links stay with a note that you rename or move
when it has an id.

```bash
npm run obsidian -- ids --source <vault>           # says what it would do
npm run obsidian -- ids --source <vault> --write   # writes the property okf-id
```

This is the only command that changes a vault. Make a copy of the vault
before the first `--write`.

## Options

| Option | For | Meaning |
| --- | --- | --- |
| `--source` | all | the vault, as a folder or as the `https://` address of a Git repository (`ids` takes only a folder) |
| `--exclude` | all | a folder to leave out, such as `Templates`; more than once if needed |
| `--title` | `serve`, `publish` | the title of the bundle, else the name of the vault |
| `--id` | `serve`, `publish` | the lasting name of the bundle, else made from the name of the vault. Set it when the folder may be renamed |
| `--author` | `serve`, `publish` | who wrote the notes, such as `human:anna`. Without it the pages name nobody |
| `--target`, `--path`, `--branch` | `publish` | where the bundle goes |
| `--host`, `--port`, `--format` | `serve` | how the service answers |

## What becomes of a note

| In Obsidian | In OKF |
| --- | --- |
| properties | the front matter. A property OKF does not know becomes `x-obsidian-<name>` |
| a note without `type` | `type: Note` |
| `[[Note]]`, `[[Note#Heading\|text]]` | a Markdown link to the page |
| a link to a note that is missing | its text, and a message |
| `![[image.png]]` | an image. The size after the bar is lost |
| `![[Note]]` on a line of its own | an embed of the viewer, elsewhere a link |
| `#tag` in the text or a property | `tags` |
| callouts | the five alerts note, tip, important, warning and caution |
| `==marked==` | bold |
| a folder | a folder with an `index.md` that lists its notes |
| a note named `index` or `log` | `index-note.md` or `log-note.md`, since OKF reserves both names |

## What stays out

- Notes with the property `publish: false`, hidden files such as
  `.obsidian/`, and every folder given with `--exclude`.
- Comments, `%%like this%%` and `<!-- like this -->`.
- Attachments that no published note links.
- Canvas, Bases and Excalidraw files. Blocks of Dataview and other plugins
  stay as code, and formulas stay as text.

A single line break within a paragraph shows as a space, as in all Markdown.
Obsidian shows it as a break.

Each run names what it left out. Everything else in the vault is in the
bundle, so read that list and the result before you show it to others.

`example-vault/` holds a small vault with all of this:

```bash
npm run obsidian -- serve --source apps/obsidian-okf/example-vault --exclude Templates
```
