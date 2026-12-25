# Third-party content

## The bundles of the OKF project

The folders `okf-acme-retail/`, `okf-ga4/`, `okf-stackoverflow/` and
`okf-crypto-bitcoin/` are copied from the Open Knowledge Format project,
https://github.com/open-knowledge-format/open-knowledge-format, commit
`527e81a`, folder `bundles/`. They are licensed under the Apache License
2.0; the full text is in [LICENSE-APACHE-2.0](LICENSE-APACHE-2.0).

| Folder here | Source folder |
| --- | --- |
| `okf-acme-retail/` | `bundles/acme_retail/` |
| `okf-ga4/` | `bundles/ga4/` |
| `okf-stackoverflow/` | `bundles/stackoverflow/` |
| `okf-crypto-bitcoin/` | `bundles/crypto_bitcoin/` |

Changes: the folders are renamed as shown; the generated visualisation
files `viz.html` are left out; the extension key `x-acme-not` is removed
from the front matter of `okf-acme-retail/metrics/gross-margin.md`. The
log of that bundle still mentions the key. Everything else is unchanged.

## The espresso machine

The folder `fina-s1/` is by Armin Pfarr and licensed under the Creative
Commons Attribution 4.0 International License (CC BY 4.0),
https://creativecommons.org/licenses/by/4.0/. The product, its maker and
all addresses in it are invented; the photos and signs were made for it.

Changes: the extension keys `x-dyxml-*` are removed from the front matter
of every page, and every page carries the review of its author of
2026-12-15 as `verified`. Everything else is unchanged.

The folder `fina-s2/` is derived from `fina-s1/`, under the same licence:
the manual of a variant of the machine with a steam boiler in place of
the thermoblock. Its log names the pages that changed in content; the
photos and signs are those of `fina-s1/`.

The folders `fina-s1-scp/` and `fina-s2-scp/` are copies of `fina-s1/`
and `fina-s2/`, under the same licence, with the map `x-okf-scp` of the
OKF Structured Concept Profile added to the front matter, " (SCP)" added
to the title, a paragraph on the profile in the root `index.md` and an
entry in the log. Everything else is unchanged.

The folders `fina-s1-scp-de/` and `fina-s2-scp-de/` are German
translations of `fina-s1-scp/` and `fina-s2-scp/`, under the same licence,
made for this repository from the English text. Each page keeps the type,
the concept id, the revision and the relations of its English page, the
root declares the language `de`, and the images are the same. Pages the
two manuals share have the same German text in both translations.

The folder `fina-scp-combined/` unites `fina-s1-scp/`, `fina-s2-scp/`,
`fina-s1-scp-de/` and `fina-s2-scp-de/` under the same licence. Each is a
folder of it, and a page the two machines share stands only once, in the
folder of the Fina S1. The texts and images of the pages are unchanged.
The German pages carry the language `de` in the map `x-okf-scp`. The
`index.md` files, the four maps in `maps/` and the log were written for
this repository.

## My Virtual Gallery

The texts of `my-virtual-gallery` were written for this repository. Its
134 images come from Wikimedia Commons, each under its own licence or in
the public domain. The page `image-credits.md` of the bundle names the
author, the licence and the source of every one.
