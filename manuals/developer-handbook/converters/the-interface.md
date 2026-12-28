---
type: Reference
title: The interface
description: Version 1 of the interface between a web service and the viewer, with every field, rule, limit and answer to a failure.
tags: [reference, interface, http, sources]
generated: { by: claude-code/2.1.358, at: "2026-12-25T16:20:00Z" }
---

# The list of bundles

The viewer sends `GET` to the address an admin entered. The answer is JSON.

```json
{
  "interface": 1,
  "producer": "my-service/1.0",
  "bundles": [
    {
      "id": "workshop",
      "version": "9f2c41d7",
      "format": "directory",
      "url": "workshop/files",
      "changedAt": "2026-12-25T14:30:00Z"
    },
    {
      "id": "handbook",
      "version": "51be07aa",
      "format": "zip",
      "url": "handbook.zip"
    }
  ]
}
```

| Field | Required | Meaning |
| --- | --- | --- |
| `interface` | yes | the version of the interface, the number 1 |
| `producer` | no | name and version of the program, to show |
| `bundles` | yes | all bundles, also those that did not change |
| `id` | yes | the lasting name, of lowercase letters, digits and single hyphens |
| `version` | yes | any text that is another one exactly when the content is another one |
| `format` | yes | `directory` or `zip` |
| `url` | yes | the address of the zip file or of the list of files, relative to this list |
| `changedAt` | no | when the bundle last changed, to show |

Fields the viewer does not know are ignored.

# A bundle as a directory

`url` leads to a second list. The viewer fetches each file on its own and
takes files with a known hash from its last state.

```json
{
  "base": "content/",
  "files": [
    { "path": "index.md", "size": 97, "sha256": "<64 hexadecimal digits>" },
    { "path": "img/lathe.png", "size": 20480, "sha256": "<64 hexadecimal digits>" }
  ]
}
```

| Field | Required | Meaning |
| --- | --- | --- |
| `files` | yes | every file of the bundle |
| `path` | yes | the path in the bundle, with `/`, without `..` |
| `size` | yes | the size in bytes |
| `sha256` | yes | the SHA-256 of the content |
| `base` | no | where the files lie, relative to this list. Without it they lie beside the list |

# A bundle as a zip file

`url` leads to a zip file with `index.md` at its top, or with one folder that
holds the bundle.

# Rules for addresses

- Every address stays on the server of the first list, with the same scheme,
  host and port.
- The viewer follows no redirect.
- It sends the token as `Authorization: Bearer <token>` with each request.
- No name is fixed. The addresses may lead to files on a plain web server.

# Versions

A hash over all paths and contents is the best version. A time alone misses a
deleted page. When a converter gets better, its own version belongs into the
hash too.

If the content may change between the list and the fetch, send the header
`OKF-Bundle-Version` with the zip file or the list of files. It names what
was really delivered and counts more than the list.

A service may send an `ETag` with the list of bundles and answer 304.

# When the viewer asks

The viewer asks at most once a minute, and only while someone reads. An admin
changes this time with `OKF_REFRESH_SECONDS`. A service that wants to be read
at once calls `POST /sync` of the viewer with the token of that
installation.

# When something fails

| What happens | What the viewer does |
| --- | --- |
| no answer, or a status such as 401 or 503 | keeps the last state and names the reason to the admin |
| the list breaks a rule | takes nothing from it and keeps the last state |
| one bundle cannot be fetched | keeps the last state of this one and takes the others |
| a file does not match its hash | the same |
| a bundle is missing in the list | removes the bundle. Its comments stay stored |
| the list is empty | removes all bundles of the service |
| a page breaks OKF | shows it and lists the finding |

Answer 503 while your service starts or cannot read its data.

# Limits

| What | Limit |
| --- | --- |
| bundles of a service | 100 |
| list of bundles | 1 MB, within 10 seconds |
| list of files | 16 MB |
| one bundle, unpacked | 512 MB and 20,000 files |
| all bundles of a service, unpacked | 2 GB |
| everything that changed | 5 minutes |

# Checking a service

```bash
npm run check-source -- <address of the list>
```

| Exit code | Meaning |
| --- | --- |
| 0 | the service keeps the rules, and no finding is an error |
| 1 | a rule is broken, or a page has an error |
| 2 | the call was wrong |

For a service with a token, put the token into a variable whose name starts
with `OKF_SOURCE_` and name it with `--token-variable`.
