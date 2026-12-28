---
type: Guide
title: Settings
description: Every variable of the viewer and of the Compose files, and what lies in the data directory.
tags: [settings, environment, data-directory]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:30:00Z" }
---

# One list for everything

The viewer is set up with variables of the environment. You rarely need
more than three of them, but here is every one, so you never have to
guess.

# The variables of the viewer

| Variable | Meaning |
| --- | --- |
| `OKF_LIBRARY` | the library file that seeds `library.json` in the data directory on the first start; afterwards a change of the file has no effect |
| `OKF_BUNDLE` | in place of `OKF_LIBRARY`, one path: a bundle, which the start page opens, a folder of bundles, or a zip file |
| `OKF_DATA` | the data directory; `.data` beside the server by default, `/data` in the image |
| `OKF_URL` | the main address, such as `https://<subdomain>.<domain>`; passkeys are bound to its host. Behind Compose it is set from `OKF_HOST` |
| `OKF_SETUP_TOKEN` | the token that creates the first admin while there is no account; remove it afterwards |
| `OKF_SYNC_TOKEN` | the token with which a script reads the sources anew at `POST /sync` |
| `OKF_AUTH_SECRET` | the session secret, at least 32 characters; without it one is generated in the data directory |
| `OKF_TRUSTED_ORIGINS` | further addresses from which a browser may sign in, separated by commas, such as `http://192.168.1.20:3382`. Without it signing in works only at `OKF_URL`. While `OKF_URL` is a `localhost` address, or missing, every local address of the computer works too. With `npm run viewer` the pages react on another device only at an address named here or in `OKF_URL` |
| `OKF_SIGN_IN_LIMIT` | sign-in attempts per minute and address; 30 by default |
| `OKF_ACCOUNT_SIGN_IN_LIMIT` | sign-in attempts per minute and user name, 5 by default |
| `OKF_MCP_LIMIT` | MCP requests per minute and agent, 120 by default |
| `OKF_MCP_PUBLIC` | `true` lets a client read through `/mcp` without an API key. It sees the bundles a guest sees and gets no comment tools. Without it every request to `/mcp` needs the key of an agent |
| `OKF_MCP_GUEST_LIMIT` | MCP requests per minute and address without a key, 30 by default |
| `OKF_COMMENT_LIMIT` | comments written or answered per minute and account, 20 by default |
| `OKF_SYNC_LIMIT` | readings at `POST /sync` per minute, 5 by default |
| `OKF_UPLOAD_LIMIT` | uploaded cover images per minute and account, 10 by default |
| `OKF_EMBEDDING_MODEL` | switches the semantic search for agents and readers on: the name of a model, `multilingual-e5-small`, `snowflake-arctic-embed-m-v2.0` or `bge-m3`. [The semantic search](../agents/semantic-search.md#choosing-the-model) compares them. Without it the search finds by words only. The viewer fetches the model at the first start (135 to 587 MB), computes the vectors of every page in the background and shows the state on the page Settings |
| `OKF_EMBEDDING_DOWNLOAD` | `false` when the viewer must not fetch the model. Put its files into `models/<name of the model>/` of the data directory then |
| `OKF_SMTP_HOST` | the mail server for e-mail. Without it the viewer sends none, and there is neither signing up nor a forgotten password |
| `OKF_SMTP_PORT` | 465 for SSL from the start, 587 for STARTTLS; 587 by default |
| `OKF_SMTP_USER`, `OKF_SMTP_PASSWORD` | the sign-in at the mail server. For Gmail the address and an app password |
| `OKF_MAIL_FROM` | the sender, such as `OKF Viewer <viewer@<domain>>`; the user of the mail server by default |
| `OKF_MAIL_NOTIFY` | an address that hears of every account waiting for approval |
| `OKF_SIGN_UP` | who may create an account: `off` (only the admin, the default), `approval` (anyone with a confirmed address, after an admin approves it) or `open` (anyone with a confirmed address) |
| `OKF_CAPTCHA` | `turnstile` or `hcaptcha`, a check against bots in front of signing up and a forgotten password, with `OKF_CAPTCHA_SITE_KEY` and `OKF_CAPTCHA_SECRET` from the service |
| `OKF_REFRESH_SECONDS` | how often the viewer looks for changed sources; 60 by default, at least 5 |
| `OKF_VISIBILITY_STRICT` | `true` makes the viewer strict: a new bundle is seen by the admins only until an admin releases it. Otherwise a new bundle is seen by everyone until an admin hides it |
| `OKF_EXTENSIONS` | the [extensions and features](../admins/extensions.md) that are on until the admin switches one: names from `maps`, `skills`, `hazards`, `embeds`, `scp`, `ratings`, `related`, `svg-images` and `reader`, separated by commas, or `none`. Without it all nine are on |
| `OKF_STYLE` | the style variant while the admin has chosen none: `okf`, `playful` for Playground, `rhino` for Rhino, `cortex` for Cortex, or the name of a custom variant |
| `OKF_SOURCE_...` | the token of a private Git source or a web service, such as `OKF_SOURCE_HANDBOOK`, named in the source; never written into the library |

# Where the settings stand

`npm run viewer` reads the file `apps/bundle-viewer/.env.local`, one
`NAME=value` per line. Git ignores that file. A variable set in the
terminal comes before it. `PORT` changes the port there, 3382 without it.
With Docker the settings stand in `docker/.env`.

Both Compose files, `compose.local.yml` and `compose.vps.yml`, show the
same list of every option of the viewer under `environment`. An optional
line is commented out and shows the default or an example. Remove the `# `
in front to switch it on there, or set the name in `.env`. A line that is
on in the Compose file comes before `.env`. Passwords and tokens belong
into `.env` or `sources.env` only.

# The variables of the Compose files

| Variable | Meaning |
| --- | --- |
| `OKF_IMAGE` | the image, required |
| `OKF_PULL_POLICY` | `never` for an image you built yourself, `always` by default |
| `OKF_PORT` | only for `compose.local.yml`: the port on your computer, 3000 by default |
| `OKF_HOST` | `<subdomain>.<domain>`, without `https://`, required |
| `OKF_DATA_DIR` | the data directory on the server; `/srv/okf-bundle-viewer` |
| `OKF_BACKUP_DIR` | where the daily backups go; `/srv/okf-bundle-viewer-backup` |
| `TRAEFIK_NETWORK`, `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERTRESOLVER` | the names of Traefik; `traefik-proxy`, `websecure`, `letsencrypt` |
| `ACME_EMAIL` | only for the Traefik of the repository |
| `COMPOSE_PROFILES` | the converters that run beside the viewer, `obsidian`, `csv` or `obsidian,csv`; none by default |
| `OKF_SOURCE_CONVERTERS` | the token between the viewer and these converters, a long random word of your own. It has to stand in `.env` |
| `OKF_OBSIDIAN_DIR`, `OKF_CSV_DIR` | the folder with the vault, and the one with the table |
| `OKF_OBSIDIAN_ID`, `OKF_CSV_ID` | the lasting names of the bundles; `notes`, `table` |
| `OKF_OBSIDIAN_TITLE`, `OKF_CSV_TITLE` | their titles. `Notes` for the vault, and for the table the one of its `csv-okf.json` |
| `OKF_CONVERTERS_IMAGE`, `OKF_CONVERTERS_PULL_POLICY` | the image of the converters, and `never` for one you built yourself |

# The library file

The library file is the start configuration: a title, the sources and the
folders with their bundles. [The start configuration](configuration.md)
describes it with examples, the folders as an outline among them.

```json
{
  "title": "Workshop Library",
  "sources": [
    { "id": "handbooks", "kind": "directory", "directory": "bundles", "layout": "collection" },
    { "id": "lamp", "kind": "zip", "file": "lamp.zip" }
  ],
  "folders": [
    { "name": "Machines", "folders": [{ "name": "Lamps", "bundles": ["lamp"] }] }
  ]
}
```

> [!IMPORTANT]
> The library file is only the seed. Once `library.json`
> lies in the data directory, the admin changes sources and folders in
> the browser ([Sources](../admins/sources.md),
> [Folders](../admins/folders.md)). Another library file or path seeds it
> anew; the old one stays as `library.previous.json`.

# The data directory

It belongs to the viewer alone. Among its files:

| File | Content |
| --- | --- |
| `library.json` | the library: sources and folders, as the admin changes them |
| `library-seed.json` | which library file or path seeded it |
| `library.previous.json` | the library before it was seeded anew from another seed |
| `index.sqlite` | the search index, built anew from the sources when it is missing, no longer matches them or comes from another version of the viewer |
| `backup-state.json` | when the backup last ran, and whether it succeeded |
| `storage/` | the fetched Git repositories and unpacked zip files |
| `folder-images/` | the cover images the admin uploaded |
| `users/` | accounts, sessions, API keys, comments and ratings |
