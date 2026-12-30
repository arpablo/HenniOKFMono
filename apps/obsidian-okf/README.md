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
| `--source-path` | `serve`, `publish` | the folder of the vault in the source, when it is not the whole |
| `--source-branch` | `serve`, `publish` | the branch or tag of a repository as the source, else its default branch |
| `--exclude` | all | a folder to leave out, such as `Templates`; more than once if needed |
| `--title` | `serve`, `publish` | the title of the bundle, else the name of the vault |
| `--id` | `serve`, `publish` | the lasting name of the bundle, else made from the name of the vault. Set it when the folder may be renamed |
| `--author` | `serve`, `publish` | who wrote the notes, such as `human:anna`. Without it the pages name the converter |
| `--target`, `--path`, `--branch` | `publish` | where the bundle goes |
| `--host`, `--port`, `--format` | `serve` | how the service answers |

## The file `obsidian-okf.json`

A file with this name in the root of the vault says how the vault is
converted. Every key is optional, and a vault without the file gets the
defaults. This one shows all keys.

```json
{
  "convert": "marked",
  "marks": {
    "properties": { "publish": true },
    "tags": ["share"],
    "folders": ["Public"]
  },
  "exclude": ["Templates", "Private"],
  "types": {
    "default": "Concept",
    "rename": { "Book note": "Reference" },
    "folders": { "Journal": "Journalentry" }
  },
  "maps": {
    "types": ["MOC"],
    "folders": ["Maps"],
    "files": ["Start.md", "Projects/Overview.md"]
  },
  "modified": ["updated"],
  "description": {
    "properties": ["summary"],
    "fromText": true
  },
  "provenance": {
    "actors": { "Anna Muster": "human:anna" },
    "author": "human:anna",
    "generatedBy": ["author"],
    "verifiedBy": ["reviewed by"],
    "verifiedAt": ["reviewed on"],
    "sources": ["source", "url"],
    "status": ["state"],
    "statusMap": { "done": "stable", "old": "deprecated" },
    "staleAfter": ["review until"],
    "supersededBy": ["replaced by"]
  },
  "index": {
    "name": "About {folder}",
    "mark": { "x-origin-index": true },
    "type": "OKF-Map"
  }
}
```

| Key | Default | Meaning |
| --- | --- | --- |
| `convert` | `"all"` | `"all"` converts every note, `"marked"` only those with a mark |
| `marks.properties` | none | a note is marked when a property has this value, or a list that holds it |
| `marks.tags` | none | a note is marked by this tag or one below it, such as `#share/web` |
| `marks.folders` | none | a note is marked by lying in this folder |
| `exclude` | none | folders to leave out with all their files, in addition to `--exclude` |
| `types.default` | `"Concept"` | the type of a note without one |
| `types.rename` | none | a new name for a type of the vault. A type that is not named stays as it is |
| `types.folders` | none | the type of the notes in a folder that have none of their own |
| `maps.types`, `maps.folders`, `maps.files` | none | the notes that become maps (`OKF-Map`) |
| `modified` | the time of the file | the property with the date of the last change, or a list of which the first with a date counts |
| `description.properties` | none | the properties with the description. The first with a text counts, then `description` |
| `description.fromText` | `false` | `true` takes the first paragraph, up to 200 characters, when no property has a description |
| `provenance` | see below | which properties say who wrote and checked a note, and what it rests on |
| `index` | see below | what becomes of an `index.md` of the vault |

- One mark is enough. `publish: false` keeps a note out whatever its marks.
- The type of a note is decided in this order. A map comes first, then the
  type of the note itself, then its innermost folder, then the default.
- A folder always means everything below it too. Upper and lower case do not
  matter in names of folders, files, types, tags and properties.
- A date without a time zone is read as UTC. In a Git repository the time
  of the last commit stands for the time of the file.
- A mistake in the file, such as an unknown key, ends the conversion. A
  folder or file that does not exist is named in the messages.

The date goes into `generated.at`, where OKF 0.3 keeps the time of the last
change. OKF wants an actor beside it. That is the one of the note, then `--author`,
then `provenance.author`, then the converter itself.

Do not name a property with the date of creation, such as `created`. A review
counts only when it is not older than the last change. With the date of
creation in its place, an old review would go on counting for a text that was
rewritten since. The converter names notes whose review counts although their
file changed on a later day.

### Provenance

Each key names one property of the vault or a list of them.

| Key | Fills in OKF |
| --- | --- |
| `generatedBy` | `generated.by`, who wrote the note |
| `verifiedBy`, `verifiedAt` | `verified`, who checked it and when. Both are needed |
| `sources` | `sources`. A value is an address, a link to a note or file, or a text such as the title of a book. All the properties named count |
| `status` | `status`, which is `draft`, `stable` or `deprecated`. `statusMap` translates other words |
| `staleAfter` | `stale_after`, a date |
| `supersededBy` | `superseded_by`, a link to a note or an address. It counts only with the status `deprecated` |

OKF names people and tools in a form of its own, such as `human:anna`,
`team:docs` or `writer/1.0`. `actors` says which name of the vault stands for
which of them, also when the name is a link such as `[[Anna Muster]]`. A name
without an entry is left out with a message. A property that already has the
form OKF asks for, such as `generated` with `by` and `at`, comes first.

### An `index.md` in the vault

Every folder of the bundle has an `index.md`. The converter writes it when the
vault has none. In OKF this file lists its folder, is no page of its own and
holds no properties. So the properties of an `index.md` of the vault decide.

- **With properties** it becomes a page of its own, with everything a note
  gets. A new `index.md` beside it lists it first. Links to the old file lead to
  the new page.
- **Without properties** it stays the index. Its text is kept, and links to
  the notes and folders it does not mention follow below. If `maps` names it,
  it becomes a page too.

| Key | Default | Meaning |
| --- | --- | --- |
| `index.name` | `"index-note"` | the name of the new page. `{folder}` stands for the name of its folder |
| `index.mark` | `{ "x-origin-index": true }` | a property with its value that every such page gets, so that you can find them later. Its name starts with `x-`, as OKF asks of keys of one's own |
| `index.type` | none | one type for all these pages, whatever type they had. `"OKF-Map"` makes them maps of the viewer. Without it the usual rules for types count |

### Maps

The text of a map stays as it is in the vault. The viewer leads through its
pages in the order of the links in its lists, and shows the headings and bold
lines over them as groups. If no list has a link, the links
in the text count.

## What becomes of a note

| In Obsidian | In OKF |
| --- | --- |
| properties | all of them stand under `x-origin-properties` with their names and values. Those OKF knows, and those starting with `x-`, stand in the front matter too |
| a note without `type` | `type: Concept`, unless `obsidian-okf.json` says otherwise |
| `[[Note]]`, `[[Note#Heading\|text]]` | a Markdown link with the path to the page. A name without a path is found in any folder. Of several notes with it the one in the root counts, then the one beside, then the one highest up |
| a link to a note that is missing | its text, and a message |
| `![[image.png]]` | an image. The size after the bar is lost |
| `![[Note]]` on a line of its own | an embed of the viewer, elsewhere a link |
| `#tag` in the text or a property | `tags` |
| callouts | the five alerts note, tip, important, warning and caution |
| `==marked==` | bold |
| a folder | a folder with an `index.md` that lists its notes |
| a note named `index` | a page of its own when it has properties, else the index of its folder |
| a note named `log` | `log-note.md`, since OKF reserves the name |

## What stays out

- Notes with the property `publish: false`, hidden files such as
  `.obsidian/`, and every folder given with `--exclude` or in
  `obsidian-okf.json`.
- Notes without a mark, when `obsidian-okf.json` asks for one.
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
npm run obsidian -- serve --source apps/obsidian-okf/example-vault
```
