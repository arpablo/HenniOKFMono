---
type: Concept
title: Sources
description: The kinds of sources and their layouts, the list of sources as JSON, how a Git repository is fetched and a zip file unpacked, the storage, tokens and the rules of security.
tags: [sources, git, zip, directory, security]
generated: { by: claude-code/2.1.337, at: "2026-12-06T07:00:00Z" }
---

# Five ways to hold bundles

| Kind | Layout | What it is |
| --- | --- | --- |
| `directory` | `bundle` | a directory that is one bundle |
| `directory` | `collection` | a directory with one bundle per subdirectory |
| `zip` | (always one) | a zip file that is one bundle |
| `git` | `bundle` | a Git repository, or a directory in it, that is one bundle |
| `git` | `collection` | a Git repository, or a directory in it, with one bundle per subdirectory |

In a collection every subdirectory whose name does not start with a dot
and that holds at least one Markdown file is a bundle; files beside them,
such as a `README.md`, are not read. The layout is named, not guessed: a
bundle without a root `index.md` is still one bundle, with the finding
`index-missing`.

The name of a bundle, from which the index takes its slug, is the name of
its subdirectory in a collection. A single bundle takes the name of its
directory, of its zip file without `.zip`, or the last segment of the path
in the repository, else the name of the repository. Findings name a
single bundle by the id of its source, a bundle of a collection by
`<source id>/<name>`.

# The list of sources

An application keeps its sources as JSON; `parseSourceList()` reads it and
`checkSource()` checks one entry:

```json
{
  "sources": [
    { "id": "local", "kind": "directory", "directory": "bundles", "layout": "collection" },
    { "id": "manual", "kind": "zip", "file": "uploads/manual.zip" },
    {
      "id": "examples",
      "kind": "git",
      "url": "https://<subdomain>.<domain>/<owner>/<repository>.git",
      "ref": "main",
      "path": "okf",
      "layout": "collection",
      "tokenVariable": "OKF_SOURCE_EXAMPLES"
    }
  ]
}
```

| Field | Kinds | Meaning |
| --- | --- | --- |
| `id` | all | a slug of at most 40 characters, unique in the list; it names the storage of the source |
| `kind` | all | `directory`, `zip` or `git` |
| `layout` | directory, git | `bundle` or `collection` |
| `directory` | directory | the directory, absolute or relative to `base` |
| `file` | zip | the zip file, absolute or relative to `base` |
| `url` | git | `https://` or `http://` (other schemes only when the application allows them), without user, password, token, query or fragment |
| `ref` | git | a branch or tag; without it the default branch; a branch goes before a tag of the same name |
| `path` | git | a directory in the repository, relative, without `..`; without it the root |
| `tokenVariable` | git | the name of the environment variable that carries the token; it must start with the prefix of the application (`OKF_SOURCE_` by default) |

A field that does not belong to the kind makes the entry invalid. A faulty
entry is left out and named; the others are read. An application reports
the errors as `sources-file`.

# Fetching and unpacking

The storage of a Git or zip source is `<storage>/<id>/`. A state is laid
out in `state-<hash>/` next to the current one and replaces it as a whole;
`state.json` names the current state.

- **Git.** `git ls-remote` tells the commit of the ref; if it is the
  stored one, nothing is fetched. Otherwise the commit is fetched with
  depth 1 into a bare repository `repo.git` and its path checked out into
  the new state. Only the Git protocol over HTTP is spoken, the same for
  GitHub, Gitea and any other host. No submodules, no Git LFS (a file in
  LFS is its pointer), symbolic links become plain files. One fetch stops
  after 5 minutes.
- **Zip.** The archive is unpacked when its SHA-256 differs from the
  stored one. When everything lies in one folder, as when a folder was
  packed as a whole, that folder is the bundle. Symbolic links and
  `__MACOSX/` are left out; encrypted entries are refused. At most 20 000
  entries and 512 MB unpacked.
- **Directory.** It is read where it lies; nothing is copied.

When fetching or unpacking fails, the last state stays and the reason is
the finding `source-fetch`; without a previous state the source has no
bundles.

# Security

- Git runs as its own process without a shell, with fixed arguments;
  address, ref and path are checked before and never read as options.
- The configuration of the computer does not apply: no system or user
  settings, no stored credentials, no prompts, hooks, filters or
  signing, redirects only on the first request, only the allowed schemes.
- A token is given to Git only as the header `Authorization: Basic` in its
  environment (user `x-access-token`, as GitHub and Gitea take it), never
  in the address, an argument, a finding or a log. Recommended is a token
  that may only read the one repository. Over `http://` it travels
  unencrypted.
- The rule of the prefix keeps a list of sources from sending another
  secret of the application to a foreign address.
- An entry of a zip file cannot leave the state: names with `/` or a drive
  letter at the start or with `..` are refused by the zip library, and
  every target is checked once more.
- For fetched content the same rules hold as for every bundle: a link that
  leaves the bundle is never read.
