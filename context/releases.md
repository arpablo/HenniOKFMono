# Releases

How a release of the OKF Viewer is made, what it holds and which check
runs when.

## Making a release

1. On GitHub: "Actions", "Release", "Run workflow", branch `main`.
2. Enter the version without `v`, such as `0.1.0`. A version with a
   suffix, such as `0.2.0-rc.1`, becomes a pre-release.
3. The workflow tests, builds and then makes the tag `v0.1.0`, the image
   and the release. If anything fails, none of them is made.

A tag `v0.1.0` that is pushed, or made with a release on the page
"Releases", starts the same workflow. A release made on that page is
public at once, before the tests ran, and only gets its files at the end.
Its text stays.

Without a version the workflow is a rehearsal: everything runs, the image
is merged with `--dry-run`, and there is no tag and no release. The two
images without a tag stay in the registry.

The version in the `package.json` files plays no part. `/status` takes it
from the tag, as `git describe` names it: the image from `OKF_VERSION`,
which the workflows and `docker/build.sh` set, a clone from Git, and the
source code of a release from `apps/bundle-viewer/version.txt`, into which
Git writes it when it packs the code.

## What it holds

| Part | What |
| --- | --- |
| Notes | how to install, then the merged pull requests, which GitHub lists |
| `okf-viewer-docker-<version>.zip` | the Compose files and the templates of their settings, with the image of this version |
| Source code | for the installation with Node.js, attached by GitHub |
| Image | `ghcr.io/<owner>/okf-bundle-viewer:<version>` and `:<major>.<minor>`, for `amd64` and `arm64` |
| Image of the converters | `ghcr.io/<owner>/okf-converters` with the same tags |

`latest` follows `main` (`image.yml`), for `amd64` only. The image of the
released commit was built before the tag, so its version is still the one
before. Therefore the release starts "Image" once more, unless `main` has
moved on.

## What runs when

| Workflow | Push to `main`, pull request | Release |
| --- | --- | --- |
| `check.yml` on Linux: Prettier, ESLint, types, Vitest, browser tests | yes | yes |
| `windows.yml`: `npm ci` and `npm run viewer`, types, Vitest, production build with the browser tests | no | yes |
| `long.yml` on Linux: browser tests in Firefox and WebKit, load test with 1,000, 5,000 and 50,000 pages | no | yes |
| Image `amd64`: started, backup, restore | after the push to `main` | yes |
| Image `arm64`: the same, on an ARM runner | no | yes |
| Image of the converters: each one serves and converts its example | after the push to `main`, on `amd64` | yes, on both |

`image.yml` also runs by hand on any branch and publishes only from `main`.
Run it before the merge of a change to an image, because `check.yml` builds
none: `gh workflow run image.yml --ref <branch>`.

`windows.yml` also runs by hand, for a change that may break Windows, and
`long.yml` for a change to the layout, to the scripts in the browser or to
the index. The load test fails on a wrong answer, never on a slow one: its
times stand in the summary of the run.
