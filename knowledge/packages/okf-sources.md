---
type: Package
title: "@okfmono/okf-sources"
description: Where bundles come from - a directory, a zip file or a Git repository, each with one bundle or several - the list of sources, fetching, unpacking, and the bundle locations it hands to the index.
tags: [package, sources, git, zip, directory, fetching]
generated: { by: claude-code/2.1.337, at: "2026-12-06T07:00:00Z" }
---

# What it is for

`@okfmono/okf-sources` turns a list of sources into the bundles they hold.
A source is a directory, a zip file or a Git repository on GitHub, Gitea
or any host that speaks Git over HTTP. A directory and a repository hold
one bundle or several; a zip file holds one. What it returns has the shape
`buildIndex()` of `@okfmono/okf-index` takes, so several applications can
share the same way from their sources to their index. It never writes into
a source.

# Modules

| Module | What | Main exports |
| --- | --- | --- |
| `source` | the kinds and layouts of a source, checking one entry, reading a list from JSON, the rules for addresses, refs, paths and token variables | `Source`, `DirectorySource`, `ZipSource`, `GitSource`, `SourceLayout`, `checkSource()`, `parseSourceList()`, `sourceEntry()`, `layoutOf()`, `tokenFromEnvironment()`, `urlAllowed()`, `refAllowed()`, `repositoryPathAllowed()`, `tokenVariablePattern()`, `GIT_SCHEMES`, `TOKEN_PREFIX`, `SOURCE_LIMITS` |
| `git` | fetching a repository shallow into the storage of its source, the environment of Git, the stored state | `fetchGit()`, `remoteState()`, `gitEnv()`, `explainGitError()`, `storedState()`, `stateName()`, `FetchError`, `StoredState`, `FETCH_TIMEOUT_MS` |
| `zip` | unpacking a zip file into the storage of its source, with limits; finding the bundle folder inside | `fetchZip()`, `bundleDirectoryOf()`, `fileHash()`, `ZIP_LIMITS`, `ZipLimits` |
| `load` | reading one source or a list, the bundle locations, the directory of a bundle for the index, cleaning up the storage | `loadSource()`, `loadSources()`, `bundleRootOf()`, `cleanUpStorage()`, `statesOf()`, `directoryFingerprint()`, `singleName()`, `SourceOptions`, `SourceResult`, `SourceBundle` |

# How it behaves

- **Five ways.** A directory or a repository with `layout: "bundle"` is
  one bundle; with `layout: "collection"` every subdirectory with a
  Markdown file is one (`subBundles()` of `@okfmono/okf/bundle`). A zip
  file is one bundle. The details are in [Sources](../concepts/sources.md).
- **The application names the storage.** `SourceOptions.storage` is a
  directory the package alone writes into, one subdirectory per Git or
  zip source. Relative directories and zip files resolve from
  `SourceOptions.base`.
- **Never throws for a source.** A source that cannot be fetched keeps its
  last state; the reason stands in `SourceResult.error` and as the finding
  `source-fetch`. A source without bundles gives `source-empty`. The
  sources do not affect each other.
- **Fetches only what changed.** A Git source is fetched only when its ref
  points to another commit, a zip file is unpacked only when its SHA-256
  changed. `SourceResult.version` says what was read; for a directory it
  is a fingerprint of paths, sizes and modification times.
- **Locations, not paths, go into the index.** A bundle's `location` is
  its path below its source (for Git and zip below the storage, starting
  with the state). `bundleRootOf(sources, options)` turns it back into a
  directory and is meant as `bundleRoot` of `configureIndex()`.
- **Cleaning up comes last.** `cleanUpStorage(storage, statesOf(results))`
  removes old states and the storage of sources that are gone; call it
  once the new index is in place.
- **Tokens stay out of sight.** The application gives a token per Git
  source through `SourceOptions.token`; `tokenFromEnvironment()` reads it
  from a variable whose name the list holds and that carries the prefix.
  Git gets it only as a header in its environment.

# Tests

`packages/okf-sources/test/`: `source` (checking entries, the list, token
variables) and `load` (a directory as one bundle and as several, a zip
file flat and in one folder, unpacking only on change, a broken zip, links
and `__MACOSX/` left out, the limits, a Git repository at a tag and a
path, with several bundles on the default branch, failures that keep the
last state, the token as a header). `tests/sources.test.ts` goes from a
list of sources to a searched index.
