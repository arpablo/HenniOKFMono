---
type: Guide
title: Web services, directories and zip files
description: The other kinds of sources, how to check a web service before you add it, and where the converters for Obsidian and CSV files stand.
tags: [sources, web-service, directory, zip]
generated: { by: claude-code/2.1.358, at: "2026-12-28T17:15:00Z" }
---

# Four kinds of sources

| Source | Set up where | Suits |
| --- | --- | --- |
| [Git repository](git-sources.md) | in the browser, under **Sources** | a bundle you keep writing |
| web service | in the browser, under **Sources** | notes in another format that a program turns into OKF |
| directory | in the library file or in `library.json` of the data directory | a folder on the server itself |
| zip file | the same | a bundle that someone sent you |

A directory holds one bundle or a collection, like a repository. A zip file
holds one bundle, and a web service names each of its bundles itself.

# Directories and zip files

A path on the server stays with whoever runs it, so you cannot create these
two in the browser. Name them in the
[library file](../installing/start-configuration.md) before the first start, or
later in `library.json` of the [data directory](../reference/data-directory.md),
and start the viewer again. Under **Sources** you can only delete them.

With Docker, mount the directory into the container with a line under
`volumes` in the Compose file, such as `- /srv/bundles:/bundles:ro`, and name
the path in the container, `/bundles`.

# A web service

A web service lists its bundles with a version for each and delivers them
over HTTP, as zip files or file by file. The program behind it may turn
any other format into OKF, such as a folder of notes. The viewer then
shows the result like every other bundle.

Under **Sources**, the button **New web service** opens a form that takes

1. an **identifier**, such as `notes`,
2. the **address of the list of bundles**, such as
   `https://<subdomain>.<domain>/okf/bundles`,
3. if the service asks for one, the name of a **token variable** that
   starts with `OKF_SOURCE_`. The viewer sends the token as
   `Authorization: Bearer <token>`.

**A new bundle of a web service is seen by the admins only**, because the
service adds bundles without asking you. Release it under **Visibility of
bundles** ([Who sees what](who-sees-what.md)).

The viewer fetches only the bundles whose version changed, and of a
bundle delivered file by file only the changed files. When the service
does not answer, or one bundle is faulty, everyone keeps reading the last
state. [Status](status.md) then names the reason. A bundle that leaves the list
leaves the library.

A service must stay on one address. The viewer follows no redirect and
fetches nothing from another server, so that the token reaches nobody
else. These limits hold for each service.

| What | Limit |
| --- | --- |
| bundles | 100 |
| one bundle, unpacked | 512 MB and 20,000 files |
| all bundles together, unpacked | 2 GB |
| the list of bundles | 1 MB, within 10 seconds |
| fetching everything that changed | 5 minutes |

You can check a service before you add it. In a copy of the source code,
with Node.js 22.18 or newer, this command reads it as the viewer would:

```bash
npm run check-source -- https://<subdomain>.<domain>/okf/bundles
```

It lists the findings of every bundle. It also fetches everything twice and
names a bundle whose version changes without its content, or the other way
round. For a service with a token, put the token into a variable such as
`OKF_SOURCE_NOTES` and add `--token-variable OKF_SOURCE_NOTES`.

Does the program run on the same server as the viewer? Then it can write
its bundles into a folder, and a directory source reads them.

The token stands in the environment of the viewer, like that of a private
repository ([The token of a private source](git-sources.md#the-token-of-a-private-source)).

# Knowledge in another format

The viewer reads only OKF. A converter stands between it and every other
format. It reads your notes or your table and hands over a bundle.

| Your situation | Way |
| --- | --- |
| You already write OKF | no converter. Use a Git repository or a folder as the source |
| Your notes lie in Obsidian | [the converter for Obsidian](../converters/obsidian-vault.md) |
| You have a table as a CSV file | [the converter for CSV files](../converters/csv-table.md) |
| Your viewer runs in Docker | [the converters as services](../converters/converters-in-docker.md) |
| Someone gave you a converter | [Connect a converter](../converters/connect-a-converter.md) |
| There is no converter for your format | the map "Write a Converter" of the **OKF Viewer Developer Handbook** |
