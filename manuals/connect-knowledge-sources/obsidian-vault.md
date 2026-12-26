---
type: Guide
title: Bring in an Obsidian vault
description: Run the converter for Obsidian as a service or into a repository, decide what stays private, set types and maps, and give notes lasting ids.
tags: [obsidian, converters, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-26T14:15:00Z" }
---

# Before you start

You need a clone of the repository of the viewer, Node.js 22.18 or newer
and one installation.

```bash
git clone https://github.com/arpablo/HenniOKFMono.git
cd HenniOKFMono
npm ci
```

# Decide what others may see

**Every note goes into the bundle unless you say otherwise.** You have four
ways to keep something out.

- Give a note the property `publish: false`.
- Leave out a whole folder with `--exclude`, such as `--exclude Journal`, or
  under `exclude` in the file `obsidian-okf.json`.
- Convert only notes that carry a mark. The next section shows how.
- Put a remark between `%%` signs. The converter removes it.

An attachment goes along only when a published note links it.

Links such as `[[Tomato]]` need no path. The converter finds the note in any
folder, as [Links between notes](obsidian-configuration.md#links-between-notes)
explains with examples.

# Say how the vault is converted

Put a file named `obsidian-okf.json` into the root of the vault. It holds what
should be the same on every run. This one leaves out the templates, gives
the notes of a folder a type and turns old index pages into maps.

```json
{
  "exclude": ["Templates"],
  "types": {
    "folders": { "Journal": "Journalentry" }
  },
  "modified": ["updated"],
  "index": { "type": "OKF-Map" }
}
```

The file can also convert marked notes only, rename types, choose the
description and fill the provenance. [The file obsidian-okf.json](obsidian-configuration.md)
describes every key with an example.

Each page keeps all properties of its note, and readers can see them. Look
through your properties before you publish.

# Try it into an empty folder

```bash
npm run obsidian -- publish --source <vault> --exclude Templates --target <empty-folder>
```

The output names each note that was left out, each link without a target and
each part that could not be converted. Look into the folder before you go
on. Your vault is not changed.

# Run it as a service

```bash
npm run obsidian -- serve --source <vault> --exclude Templates --title "Garden notes" --id garden-notes
```

The command prints an address. Enter it in the viewer under **Sources**,
**New web service**. The new bundle is visible to admins only, until you
release it under **Visibility of bundles**.

The service answers only programs on the same computer. For others, set a
token in the variable `OKF_PRODUCER_TOKEN` and add `--host 0.0.0.0`. Put
HTTPS in front of it when it leaves your own network. In Docker,
[a service of the Compose files](converters-in-docker.md) does all of this.

# Read the vault from a Git repository

The source can be a repository in place of a folder. If the vault is only one
folder in it, name this folder with `--source-path`.

```bash
npm run obsidian -- serve --source https://<host>/<owner>/<repository>.git --source-path notes/garden
```

The converter sees this folder alone, so `obsidian-okf.json` lies in it, and
`--exclude` counts from there. A commit elsewhere in the repository changes
nothing. `--source-branch` chooses a branch or a tag. The token for a private
repository stands in `OKF_PRODUCER_SOURCE_TOKEN`.

# Write into a Git repository

```bash
npm run obsidian -- publish --source <vault> --exclude Templates --target https://<host>/<owner>/<repository>.git --path bundles/garden
```

The converter makes one commit when something changed, and none otherwise.
The folder after `--path` belongs to it alone. If it finds a file there that
it did not write, it stops. A token for the repository stands in
`OKF_PRODUCER_TARGET_TOKEN`.

In the viewer, add the repository as a Git source with the same path. To
update it by itself, start the command on a schedule.

# Give notes a lasting id

Without an id a comment belongs to the path of a note. Rename the note, and
the comment stays behind. This command shows which notes have no id yet.

```bash
npm run obsidian -- ids --source <vault>
```

With `--write` it adds the property `okf-id` to each of them. This is the
only command that changes your vault, so make a copy first.

The file `apps/obsidian-okf/README.md` lists every option and what becomes of
each element of a note.
