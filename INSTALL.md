# Installing the OKF Viewer on a VPS

This guide puts the OKF Viewer (`apps/bundle-viewer`) on a virtual
server with Docker, such as a VPS of Hostinger, behind Traefik with a
certificate of Let's Encrypt. At the end the library answers at
`https://<subdomain>.<domain>`, you are its admin, and a daily backup runs.

Everything runs as `root` on the VPS unless a step says otherwise. Text in
angle brackets, such as `<subdomain>.<domain>`, stands for your own value.

## Contents

1. [What you get](#what-you-get)
2. [What you need](#what-you-need)
3. [Step 1: prepare the VPS](#step-1-prepare-the-vps)
4. [Step 2: point the domain at the VPS](#step-2-point-the-domain-at-the-vps)
5. [Step 3: Traefik](#step-3-traefik)
6. [Step 4: get the files onto the VPS](#step-4-get-the-files-onto-the-vps)
7. [Step 5: the image](#step-5-the-image)
8. [Step 6: the data directory](#step-6-the-data-directory)
9. [Step 7: the settings in docker/.env](#step-7-the-settings-in-dockerenv)
10. [Step 8: start and check](#step-8-start-and-check)
11. [Step 9: the first admin](#step-9-the-first-admin)
12. [Step 10: bundles, sources and folders](#step-10-bundles-sources-and-folders)
13. [Signing up and e-mail](#signing-up-and-e-mail)
14. [Semantic search](#semantic-search)
15. [Updating and going back](#updating-and-going-back)
16. [Backup and restore](#backup-and-restore)
17. [Reading the sources from outside](#reading-the-sources-from-outside)
18. [Troubleshooting](#troubleshooting)
19. [Showing one bundle](#showing-one-bundle)
20. [Without a terminal: the Docker Manager of Hostinger](#without-a-terminal-the-docker-manager-of-hostinger)

## What you get

| File | What it is |
| --- | --- |
| `docker/Dockerfile` | the image: the server of the library on Node 22, with `git` for Git sources, running as the user `node` (UID 1000) on port 3000 |
| `docker/Dockerfile.converters` | the image of the converters for Obsidian and CSV files, for the optional services of the Compose files |
| `docker/build.sh` | builds the image with its version, commit and build time, which `/status` shows |
| `docker/compose.vps.yml` | the OKF Viewer on the VPS, attached to the network of Traefik, with the short service `data-owner` that gives the data directory to UID 1000 before each start |
| `docker/compose.traefik.yml` | Traefik itself, for a VPS that has none yet |
| `docker/vps.env.example` | the template of `docker/.env`, the settings of the VPS |
| `docker/sources.env.example` | the template of `docker/sources.env`, the tokens of Git sources |
| `docker/backup.sh` | the backup of the data directory |
| `docker/library.json` | the empty library the image starts with |
| `.github/workflows/image.yml` | builds the image after every green check of `main`, starts it once, and publishes it to the GitHub Container Registry |
| `.github/workflows/release.yml` | makes a release: checks on Linux and Windows, the image with its version for `amd64` and `arm64`, and the files of the release |

The image holds no data. Everything the instance keeps lies in one
directory on the VPS, mounted into the container at `/data`:

| In the data directory | What | Backed up |
| --- | --- | --- |
| `library.json` | the sources and folders of the library, as the admin changes them | yes |
| `users/` | accounts, comments and ratings (`users.sqlite`) and the generated session secret | yes |
| `styles/` | the chosen and the custom style variants | yes |
| `folder-images/` | uploaded cover images of folders | yes |
| `index.sqlite`, `storage/` | the search index and the fetched sources | no, built anew |

## What you need

- **A VPS** with a 64-bit x86 processor. For one with an ARM processor
  take the image of a release (step 5). At Hostinger a plan such as KVM 1
  is enough when the image is built by GitHub (way A in step 5). To build
  the image on the VPS itself (way B), take at least 4 GB of memory.
- **A domain** whose DNS you can change, for a subdomain such as
  `<subdomain>.<domain>`.
- **A GitHub account**, only for an image built from a fork of your own.
- **SSH** on your computer: a terminal on macOS or Linux, PowerShell or
  Windows Terminal on Windows.

## Step 1: prepare the VPS

1. In hPanel of Hostinger choose the operating system template **Ubuntu
   24.04 with Docker** for the VPS. It comes with Docker and Docker Compose.
   Choosing a template reinstalls the VPS and deletes what is on it.
2. Note the IP address of the VPS and the root password, or add your SSH
   key in hPanel.
3. Connect:

   ```bash
   ssh root@<ip-address>
   ```

4. Check that Docker and Compose run:

   ```bash
   docker --version
   docker compose version
   ```

   Compose needs version 2.24 or newer (the setting `env_file` with
   `required: false` needs it).
5. Open only the ports 22 (SSH), 80 and 443 in the firewall of the VPS
   (in hPanel, or with `ufw`). Port 3000 of the container is never opened:
   only Traefik talks to it.
6. Bring the system up to date:

   ```bash
   apt update && apt upgrade -y
   ```

## Step 2: point the domain at the VPS

At the provider of your domain create the records for the subdomain:

| Type | Name | Value |
| --- | --- | --- |
| `A` | `<subdomain>` | the IPv4 address of the VPS |
| `AAAA` | `<subdomain>` | the IPv6 address of the VPS, if it has one |

Check from your computer, after a few minutes:

```bash
nslookup <subdomain>.<domain>
```

It must name the address of the VPS before Traefik can get a certificate.

## Step 3: Traefik

Traefik accepts the requests on ports 80 and 443, gets the certificate and
passes each request to the right container. Look whether one already runs:

```bash
docker ps --format '{{.Names}}  {{.Image}}' | grep -i traefik
```

### a) Traefik runs already

Hostinger's Docker Manager, for instance, can set one up. Then the library
needs three of its names: its network, its entry point for HTTPS and its
certificate resolver. With the name of the container from the first column
as `<traefik>`:

```bash
docker inspect <traefik> --format '{{range $n, $_ := .NetworkSettings.Networks}}{{$n}} {{end}}'
docker inspect <traefik> --format '{{join .Args " "}}' | tr ' ' '\n' | grep -E 'entrypoints|certresolver'
```

The first command names the network, the second the entry points (such as
`--entrypoints.websecure.address=:443`, entry point `websecure`) and the
resolver (such as `--certificatesresolvers.letsencrypt.acme...`, resolver
`letsencrypt`). If Traefik is configured by a file instead of arguments,
look into that file. Write the three names down for step 7.

### b) No Traefik yet

The repository brings one. After step 4, when the files are on the VPS:

```bash
docker network create traefik-proxy
cd /opt/okf-bundle-viewer
echo 'ACME_EMAIL=<your-email>' >> docker/.env      # or set it in step 7
docker compose -f docker/compose.traefik.yml --env-file docker/.env up -d
```

Its names are the defaults of the library: network `traefik-proxy`, entry
point `websecure`, resolver `letsencrypt`. Let's Encrypt sends notices
about the certificates to `ACME_EMAIL`.

## Step 4: get the files onto the VPS

The VPS needs only the folder `docker/` of the repository. The simplest is a
clone:

```bash
git clone https://github.com/arpablo/HenniOKFMono.git /opt/okf-bundle-viewer
```

The repository is public, so the clone needs no login.

## Step 5: the image

There are two ways. Way A is the usual one.

### Way A: from the GitHub Container Registry

The workflow "Image" builds the image after every green run of "Check" on
`main`, starts it once in GitHub Actions, and then publishes it as
`ghcr.io/arpablo/okf-bundle-viewer` with the tags `latest`, the short
commit and the date. To build it the first time without a new commit: on
GitHub, "Actions", "Image", "Run workflow".

The package is public, so the VPS pulls it without a login. In step 7:

```text
OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:latest
```

To follow the releases and not every change, name a version in place of
`latest`, such as `0.1.0`, or `0.1` for the newest `0.1.x`. The versions
are also built for ARM (`arm64`).

An image built from a fork of your own is private at first. Make it
public in the settings of the package ("Change visibility"), or let the
VPS log in once with a personal access token (classic) that has only the
scope `read:packages`. A fine-grained token cannot read the registry.

```bash
docker login ghcr.io -u <github-user>
```

Paste the token at "Password". Docker keeps it in
`/root/.docker/config.json` for every later pull.

### Way B: build on the VPS

```bash
cd /opt/okf-bundle-viewer
docker/build.sh -t okf-bundle-viewer
```

This takes some minutes and needs at least 4 GB of memory. In step 7:

```text
OKF_IMAGE=okf-bundle-viewer
OKF_PULL_POLICY=never
```

## Step 6: the data directory

The container runs as UID 1000, so the directory must belong to UID 1000.
The Compose file sees to it: before every start its service `data-owner`
gives the directory to UID 1000 and ends, and Docker creates the directory
if it is missing. There is nothing to do here, unless the directory
should lie elsewhere: then name it in `OKF_DATA_DIR` in step 7.

## Step 7: the settings in docker/.env

```bash
cd /opt/okf-bundle-viewer
cp docker/vps.env.example docker/.env
chmod 600 docker/.env
nano docker/.env
```

| Variable | Value |
| --- | --- |
| `OKF_IMAGE` | the image of step 5, required |
| `OKF_PULL_POLICY` | `never` for an image built on the VPS; otherwise leave it out |
| `OKF_HOST` | `<subdomain>.<domain>`, without `https://`, required |
| `OKF_DATA_DIR` | `/srv/okf-bundle-viewer`, the directory of step 6 |
| `OKF_SETUP_TOKEN` | a random word for the first admin: `openssl rand -hex 32` |
| `OKF_SYNC_TOKEN` | a random word for `POST /sync`, made the same way; may stay empty |
| `OKF_AUTH_SECRET` | the session secret, at least 32 characters; empty means it is generated once in the data directory |
| `OKF_LIBRARY` | leave it out for an empty library; `/app/examples/library.json` starts with the example bundles and the documentation from the image; `/app/examples/library-github.json` with the whole collection of examples and the documentation, fetched from two public repositories on GitHub |
| `OKF_BUNDLE` | optional: one bundle in place of a library, see [Showing one bundle](#showing-one-bundle) |
| `OKF_STYLE` | optional: `okf`, `playful` (Playground), `rhino` (Rhino) or `cortex` (Cortex) while the admin has chosen none |
| `OKF_EXTENSIONS` | optional: the extensions and features that are on until the admin switches one, such as `maps,hazards,ratings`, or `none`. Without it all seven are on |
| `OKF_VISIBILITY_STRICT` | optional: `true` keeps a new bundle with the admins until one releases it at `/settings/visibility`. Without it a new bundle is seen by everyone |
| `OKF_MCP_PUBLIC` | optional: `true` lets a client read through `/mcp` without an API key. It sees the bundles a guest sees and gets no comment tools. `OKF_MCP_GUEST_LIMIT` sets its requests per minute and address, 30 by default |
| `OKF_TRUSTED_ORIGINS` | optional: further addresses from which a browser may sign in, separated by commas. Empty means only `https://<subdomain>.<domain>` |
| `OKF_SMTP_...`, `OKF_MAIL_...`, `OKF_SIGN_UP`, `OKF_CAPTCHA...` | optional: e-mail, signing up and a captcha, see [Signing up and e-mail](#signing-up-and-e-mail) |
| `OKF_EMBEDDING_MODEL`, `OKF_EMBEDDING_DOWNLOAD` | optional: the semantic search, see [Semantic search](#semantic-search) |
| `TRAEFIK_NETWORK`, `TRAEFIK_ENTRYPOINT`, `TRAEFIK_CERTRESOLVER` | the three names of step 3 |
| `ACME_EMAIL` | only with Traefik of step 3 b |

`docker/compose.vps.yml` shows every option of the viewer under
`environment`, the optional ones commented out with their default or an
example. A line that is on there comes before `docker/.env`.

From `OKF_HOST` the Compose file sets `OKF_URL` to `https://<subdomain>.<domain>`,
the main address to which passkeys are bound. A browser signs in only at this
address and at those of `OKF_TRUSTED_ORIGINS`. The headers of a request never
add one. The request limits of MCP, comments, `POST /sync` and uploads have
defaults that the manual names under Settings. `OKF_LIBRARY` is read only on
the very first start: the library then lies in the data directory as
`library.json`, and the admin changes it in the browser.

Plugins take every address from `OKF_URL`: the HTTPS origin without a
path, credentials or query. The Viewer uses that origin for plugin links
even behind a proxy. Without a valid origin in production, `/plugins`
explains the setting and plugin downloads return 404. On your own
computer `OKF_URL` may be `http://localhost:3382`, and a development
server uses that address without the setting.

### Approving plugins

The Viewer offers a plugin only after an admin approved it. Enable
Skills and plugins at `/settings/viewer` and open
`/settings/plugins` as an admin. The page lists every candidate with its
files and its findings. Review the files before approving. An approval
makes them public under `/plugins`. The first approval fixes the
marketplace name and the origin. A later change of a source makes a new
candidate, which waits for its own approval. The first version of a
plugin is 1.0.0, and every approval raises the last number by one.

Allow 16 MiB per ZIP and 64 MiB for the combined marketplace, plus room
for five versions per plugin, their source texts, SQLite journals and
backups. Both Docker backup methods include `plugin-releases/store.sqlite`
under `OKF_DATA`. Restore the whole data directory with the Viewer stopped.

The Viewer logs failed actions as `Plugin release` with the error class.
For the history, inspect a restored copy of the database with SQLite.

```sql
SELECT revision, at, actor, action, id, version, digest FROM events
ORDER BY revision DESC;
```

For bad content, activate the last good version under Plugin releases.
That changes the current selection. Retained version URLs stay
available. Then block the bad version there. Its files are deleted for
good and its addresses return 404, while the plugin and its other
versions stay. A rename or withdrawal permanently retires the old id and
blocks its downloads, including pinned versions. Previously downloaded
copies remain with their owners.

To suspend every download, switch Skills and plugins off at
`/settings/viewer`. The catalog and the pinned ZIPs then return 404,
and the store stays as it is. If storage fails, do that first. Stop the
Viewer for a restore. Check free space, restore the latest good backup,
and repeat later withdrawals before switching the extension on again.

See the [rehearsal of backup and recovery](test-support/plugins/recovery.md)
for measurements and the [client instructions](manuals/okf-viewer-documentation/agents/plugins.md)
for changing versions.
After a store exists, unsetting the flag also blocks downloads. Restore
`1` and the original origin to resume. Keep the store and the flag together
when moving the instance. Older Viewer builds ignore the flag and can
expose live content again. Disable Skills and plugins before downgrading.

Whoever can read `docker/.env` knows the tokens, hence `chmod 600`. The
file stays on the VPS and is never committed (`.gitignore` lists it).

## Step 8: start and check

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
```

Compose pulls the image (way A), runs the service `data-owner` once (it
shows as "Exited (0)", which is right), attaches the container
`okf-bundle-viewer` to the network of Traefik and starts it. Traefik gets the certificate at the
first request.

```bash
docker logs okf-bundle-viewer
```

shows "There is no account yet: create the first admin on the page
/sign-in with the setup token." Then, from the VPS or your computer:

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/sign-in
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/status
```

| Answer | Meaning |
| --- | --- |
| 200 for `/sign-in` and `/` | the library runs; reading is open to everyone |
| 307 for `/status` | right: the page needs an admin and sends a guest to sign in |
| 502 just after the start | too early; wait a few seconds |
| 502 after a minute | read `docker logs okf-bundle-viewer` |
| 404 | `OKF_HOST` or the entry point in `docker/.env` is wrong, or the container is not in the network of Traefik |
| a certificate error | the DNS of step 2 does not point at the VPS yet, or the resolver name is wrong; read `docker logs <traefik>` |

## Step 9: the first admin

1. Open `https://<subdomain>.<domain>/sign-in` in the browser. As long as
   there is no account, the page shows "Create the first admin".
2. Enter the setup token from `docker/.env`, your name, a username (3 to
   30 lowercase letters, digits, dots or underscores) and a password of at
   least 10 characters.
3. Sign in. The menu with your name now leads to "Users", "Layout",
   "Status", "Sources" and "Folders".
4. Under "Users" create further accounts: users read, comment and rate;
   admins also manage; an agent reads and comments over MCP with an API
   key, shown once.
5. Optionally add a passkey under your own account.
6. The setup token is no longer needed. Empty `OKF_SETUP_TOKEN` in
   `docker/.env` and apply it with `docker compose -f
   /opt/okf-bundle-viewer/docker/compose.vps.yml up -d`.

`/status` now shows the release and the commit of the image under "Version".

## Step 10: bundles, sources and folders

A bundle reaches the library through a source:

- **A Git repository**, the usual case on a VPS. Under "Sources" (`/settings/sources`)
  add it with an id, its address (`https://...`), optionally a branch or
  tag, a path inside the repository, and whether it holds one bundle or a
  collection of bundles. A private repository needs a token: give the
  source a token variable such as `OKF_SOURCE_HANDBOOK`, and write the
  token into `docker/sources.env` on the VPS:

  ```bash
  cd /opt/okf-bundle-viewer
  cp docker/sources.env.example docker/sources.env
  chmod 600 docker/sources.env
  nano docker/sources.env          # OKF_SOURCE_HANDBOOK=<token>
  docker compose -f docker/compose.vps.yml up -d
  ```

  The token needs only read access to that repository. The settings page
  says whether the variable is set, never its value.
- **A directory or a zip file** on the VPS. These are not created in the
  browser: a path on the server stays with whoever runs it. Mount the
  directory into the container with a further line under `volumes` in
  `docker/compose.vps.yml`, such as `- /srv/bundles:/bundles:ro`, and name
  `/bundles/...` in `/srv/okf-bundle-viewer/library.json`; then restart.
- **An Obsidian vault or a table in a CSV file.** The Compose files hold a
  converter for each as an optional service. The guide
  [Converters in Docker](manuals/connect-knowledge-sources/converters-in-docker.md)
  shows how to switch it on.

Under "Status" "Read now" reads every source at once; otherwise the library
looks every 60 seconds (`OKF_REFRESH_SECONDS`). Under "Folders"
(`/settings/folders`) sort the bundles into folders with a cover image of
up to 10 MB.

## Signing up and e-mail

Without further settings only the admin creates accounts, and the viewer
sends no e-mail. With a mail server it can do three more things:

- send a link for a forgotten password to the address of an account,
- let a signed-in person set or change the own address, which applies only
  once the link sent to it is opened,
- let visitors sign up themselves at `/sign-up`, if `OKF_SIGN_UP` allows it.

Every account that signs itself up confirms its address with a link before
it can sign in. With `OKF_SIGN_UP=approval` it then waits until an admin
approves it under "Users". The person hears of the approval by e-mail.
Accounts that an admin creates may get an address in the form, or none.
Without one the person cannot reset a forgotten password but can add an
address under "Account".

Add the variables to `docker/.env` and apply them with `docker compose -f
/opt/okf-bundle-viewer/docker/compose.vps.yml up -d`.

| Variable | Value |
| --- | --- |
| `OKF_SMTP_HOST` | the mail server. Without it no e-mail is sent |
| `OKF_SMTP_PORT` | `465` for a connection encrypted from the start (SSL), `587` for one that switches to TLS (STARTTLS). 587 by default |
| `OKF_SMTP_USER` | the user at the mail server, usually the full address of the mailbox |
| `OKF_SMTP_PASSWORD` | the password of the mailbox. It stays in `docker/.env` and is never committed |
| `OKF_MAIL_FROM` | the sender, such as `OKF Viewer <viewer@<domain>>`. Without it the user of the mail server |
| `OKF_MAIL_NOTIFY` | optional: an address that hears of every account waiting for approval |
| `OKF_SIGN_UP` | `off` (the default), `approval` or `open`. Without a mail server it stays `off` |
| `OKF_CAPTCHA` | optional: `turnstile` (Cloudflare) or `hcaptcha`, a check against bots in front of signing up and a forgotten password |
| `OKF_CAPTCHA_SITE_KEY`, `OKF_CAPTCHA_SECRET` | the two keys the captcha service gives for `<subdomain>.<domain>` |

A mailbox at the provider of the domain is the best sender. Its provider
names the server and the port, such as `smtp.<provider>` on 465. Set up SPF,
DKIM and DMARC for the domain at the provider, so that the messages do not
land in spam. The sender must be the address of the mailbox, or an alias the
provider allows for it.

A Gmail address also works for a small instance. Google then needs an app
password, which exists only with 2-Step Verification on the Google account.

1. Turn on 2-Step Verification under Security in the Google account.
2. Create an app password at https://myaccount.google.com/apppasswords.
   Google shows 16 letters in groups of four. Blanks do not matter.
3. Set `OKF_SMTP_HOST=smtp.gmail.com`, `OKF_SMTP_PORT=587`, the Gmail
   address as `OKF_SMTP_USER` and the app password as `OKF_SMTP_PASSWORD`.

Gmail sends at most a few hundred messages a day and writes the Gmail
address as the sender, whatever `OKF_MAIL_FROM` says, unless it is an alias
set up in Gmail.

The links in the messages lead to `OKF_URL`. A captcha loads a script from
the captcha service in the browser of the visitor. The log names a failed
delivery with "Mail (" and the kind of message, never the visitor.

## Semantic search

Agents and readers find pages by their words. With an embedding model the
viewer also finds pages that mean what they ask, in other words and in
another language. The model runs inside the container.
Nothing is sent to a service, and the viewer writes no answers itself.
On the search page the pages that hold every word stay in front, and up to
ten pages close in meaning follow when there are few. Below the text of a
page up to three related pages of the same bundle stand.

It is off until you name a model. Add this line to the settings of step 7
and start the container again.

```
OKF_EMBEDDING_MODEL=multilingual-e5-small
```

What happens then:

1. At the first start the viewer fetches the five files of the model from
   `huggingface.co`, about 135 MB, into `models/` of the data directory.
   It checks every file against a fixed SHA-256 and uses none that
   differs.
2. It computes the vectors of every page in the background and keeps them
   in `semantic/vectors.sqlite` of the data directory. For about 800
   pages that took under three minutes on four cores. Reading and the
   search work meanwhile.
3. After a change of the library it computes only the pages that changed.

The page Settings shows one line with the model, the state and the number
of pages. The log names the same with the prefix `semantic:`. While the
state is not "ready" agents and readers get the search by words.

| Setting | Meaning |
| --- | --- |
| `OKF_EMBEDDING_MODEL` | the name of the model: `multilingual-e5-small`, `snowflake-arctic-embed-m-v2.0` or `bge-m3`. Leave it out to switch the semantic search off |
| `OKF_EMBEDDING_DOWNLOAD` | `false` when the container must not reach the internet. Copy the files of the model into `models/<name of the model>/` of the data directory yourself then, with the folder `onnx` as in the repository of the model |

The two other models are larger downloads, 328 MB and 587 MB. In our test
they found the right page slightly more often. The page "The semantic search" of the
documentation compares them. After a change of the model the viewer
computes every vector anew.

Plan for about 1.3 GB of memory for the container while it computes the
vectors and about 1 GB afterwards. That was measured on a cloud machine,
so look at the container on your own server once. The backup leaves out
`models/` and `semantic/`. Both come back by themselves after a restore.

To switch it off, remove the line and start again. The two folders may be
deleted.

## Updating and going back

Way A: after a green run of "Image" on GitHub,

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
```

pulls the new `latest` and replaces the container; the data stays. Way B:
first `git -C /opt/okf-bundle-viewer pull` and `docker/build.sh -t okf-bundle-viewer`,
then the same command.

To go back to an earlier state, name its tag, the short commit or the date,
in `docker/.env`:

```text
OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:<commit>
```

and run `up -d` again. Remove old images now and then with
`docker image prune`.

## Backup and restore

The service `backup` of `docker/compose.vps.yml` backs up by itself: it
starts with the viewer, writes an archive at once and then every 24 hours
to `/srv/okf-bundle-viewer-backup` (`OKF_BACKUP_DIR`), and removes
archives older than 14 days (`BACKUP_DAYS`, `BACKUP_EVERY_HOURS`), but
only after a backup that succeeded: while backups fail, every older
archive stays. Its
log is the log of the container `okf-bundle-viewer-backup`; with the
Docker Manager it needs no terminal. The archive holds the same as that
of `docker/backup.sh` below.

The archive holds the settings of the admin too: the sources and folders,
who sees which bundle, what guests may, the featured bundle and the
extensions.

Where there is a terminal, `docker/backup.sh` does the same through cron.
It writes an archive of everything that is not derived to
`/srv/okf-bundle-viewer-backup`, copies the account and plugin databases with the
backup function of SQLite inside the running container, checks each copy,
and removes archives older than 14 days:

```bash
/opt/okf-bundle-viewer/docker/backup.sh
```

Daily at 03:15, with a log:

```bash
crontab -e
```

```text
15 3 * * * /opt/okf-bundle-viewer/docker/backup.sh >> /var/log/okf-bundle-viewer-backup.log 2>&1
```

| Variable | Default | What |
| --- | --- | --- |
| `OKF_DATA_DIR` | `/srv/okf-bundle-viewer` | the data directory |
| `BACKUP_DIR` | `/srv/okf-bundle-viewer-backup` | where the archives go |
| `BACKUP_DAYS` | `14` | how many days archives are kept |
| `BACKUP_EVERY_HOURS` | `24` | the time between two calls, for the notice of an overdue backup |
| `BACKUP_CONTAINER` | `okf-bundle-viewer` | the running container |
| `BACKUP_COPY_TO` | empty | an `rsync` target for a second copy on another machine |

Both ways note the result of each run in `backup-state.json` of the data
directory. The admin sees a failed backup at the top of the settings, and
one that is overdue after twice the time between two runs.

A backup only on the same VPS does not survive the loss of the VPS: set
`BACKUP_COPY_TO`, or fetch the archives regularly. Hostinger also offers
snapshots of the whole VPS.

To restore:

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml down
mkdir -p /srv/okf-bundle-viewer.restore
tar -xzf /srv/okf-bundle-viewer-backup/okf-bundle-viewer-<time>.tar.gz -C /srv/okf-bundle-viewer.restore
mv /srv/okf-bundle-viewer /srv/okf-bundle-viewer.old && mv /srv/okf-bundle-viewer.restore /srv/okf-bundle-viewer
chown -R 1000:1000 /srv/okf-bundle-viewer
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
```

The index and the fetched sources are built anew at the start. Remove
`/srv/okf-bundle-viewer.old` once everything works.

Keep `OKF_LIBRARY` or `OKF_BUNDLE` in `docker/.env` as it was at the time
of the backup, also on a new server. With another value the viewer seeds
the library anew at the start and keeps the restored one only as
`library.previous.json`.

### An archive without `visibility.json`

Archives written before 2026-12-22 lack the levels of the bundles
(`visibility.json`), what guests may (`access.json`) and the featured
bundle. Started as it is, such an archive shows **every bundle to
everyone**, also those an admin had hidden. Check before `up -d`:

```bash
ls /srv/okf-bundle-viewer/visibility.json
```

When the file is missing, keep all bundles with the admins at first. Set
`OKF_VISIBILITY_STRICT=true` in `docker/.env` and write an empty file:

```bash
echo '{ "version": 2, "bundles": {} }' > /srv/okf-bundle-viewer/visibility.json
chown 1000:1000 /srv/okf-bundle-viewer/visibility.json
```

After `up -d`, sign in as an admin, choose the level of every bundle at
`/settings/visibility` and save. The saved levels stay when you take
`OKF_VISIBILITY_STRICT` out again. Set the switches for guests at
`/settings/viewer` and the featured bundle anew.

## Reading the sources from outside

With `OKF_SYNC_TOKEN` set, a script or the webhook of a Git host reads the
sources at once, instead of waiting for the next look:

```bash
curl -X POST -H "Authorization: Bearer <sync-token>" https://<subdomain>.<domain>/sync
```

The token goes only in the header, never in the address; a token in the
query is refused with 400. The answer names each source with its state:
`read`, `cached` when fetching failed and its last fetched state was
read, or `failed`; the reason stands on `/status`.

With the Docker Manager, the browser terminal writes a new token into
`sources.env` and shows it once, to be copied:

```bash
T=$(openssl rand -hex 32) && touch /docker/okf-bundle-viewer/sources.env && sed -i '/^OKF_SYNC_TOKEN=/d' /docker/okf-bundle-viewer/sources.env && echo "OKF_SYNC_TOKEN=$T" >> /docker/okf-bundle-viewer/sources.env && echo "$T" && unset T
```

The workflow "Sync" of the repository calls `/sync` after every push to
`main` that changes `faulty-examples/` or `manuals/`. It needs the repository
variable `OKF_SYNC_URL` (`https://<subdomain>.<domain>`) and the
secret `OKF_SYNC_TOKEN` with the same word (GitHub: Settings → Secrets
and variables → Actions); without them it does nothing.

## Troubleshooting

| What you see | What to do |
| --- | --- |
| `OKF_IMAGE must be set` or `OKF_HOST must be set` | the value is missing in `docker/.env`, or Compose was started from elsewhere without it: always name the file with `-f`, so that Compose reads `docker/.env` beside it |
| `network traefik-proxy declared as external, but could not be found` | the name of the network differs (step 3 a), or it does not exist yet (step 3 b) |
| `denied` or `unauthorized` when pulling | `docker login ghcr.io` is missing or the token lacks `read:packages` (step 5 A) |
| `EACCES` or `permission denied` under `/data` in the log | a file in the data directory does not belong to UID 1000, such as after a restore by hand: `chown -R 1000:1000 /srv/okf-bundle-viewer` (the service `data-owner` changes only the directory itself) |
| the page says no library is configured | `library.json` was removed from the data directory, and `OKF_LIBRARY` names no file; set it or put the file back |
| "Create the first admin" says the token is missing | `OKF_SETUP_TOKEN` is empty; set it and run `up -d` |
| no e-mail arrives | read `docker logs okf-bundle-viewer` for lines with "Mail (". A wrong password or port shows there. Look in the spam folder, and check SPF and DKIM of the domain |
| `/sign-up` says signing up is not possible | `OKF_SIGN_UP` is `off`, or no mail server is set, which the log names at the start |
| signing in with a passkey fails | `OKF_HOST` differs from the address in the browser; passkeys are bound to that host |
| a Git source shows an error | read it under "Sources" and on `/status`; a private repository needs its token in `docker/sources.env`, and the VPS must reach the Git host |
| the build on the VPS stops without a reason | too little memory; use way A, or add swap |

The log of the library: `docker logs -f okf-bundle-viewer`. The state of the
instance, the version, the tokens as set or not set, and the last reading
of the sources: `https://<subdomain>.<domain>/status` as admin.

## Showing one bundle

For a single bundle, such as a handbook, the library needs no list of
sources: `OKF_BUNDLE` names the bundle, a directory or a zip file, and the
start page opens it at once. Before the first start:

1. Put the bundle on the VPS, such as `/srv/handbook/`, readable for
   UID 1000.
2. Mount it into the container with a line under `volumes` in
   `docker/compose.vps.yml`:

   ```yaml
       volumes:
         - ${OKF_DATA_DIR:-/srv/okf-bundle-viewer}:/data
         - /srv/handbook:/bundle:ro
   ```

3. Name it in `docker/.env`:

   ```text
   OKF_BUNDLE=/bundle
   ```

   For a zip file mount the file and name it, such as `/bundle.zip`.

`OKF_BUNDLE` comes before `OKF_LIBRARY` and, like it, is read only while
the data directory holds no `library.json`. The library then holds one
directory or zip source with the id `bundle`; the admin can add further
sources later, and once there are two bundles or a folder, the start page
shows the tiles again. A changed bundle is read again on its own, at the
latest after `OKF_REFRESH_SECONDS`.

## Without a terminal: the Docker Manager of Hostinger

On a Hostinger VPS with the template "Ubuntu 24.04 with Docker and
Traefik", the OKF Viewer can be installed in hPanel alone, without a
clone and without a terminal:

1. Point the domain at the VPS (step 2). Traefik of the template runs
   already, with the network `traefik-proxy`, the entry point `websecure`
   and the resolver `letsencrypt` (step 3 a).
2. The image comes from the GitHub Container Registry (step 5, way A).
   A private package needs the `docker login` once, which takes the
   terminal of hPanel ("Browser terminal") or SSH; a public package does
   not.
3. In hPanel, VPS, "Docker Manager", create a project named
   `okf-bundle-viewer` from YAML and paste the content of
   `docker/compose.vps.yml`.
4. Enter the settings of step 7 as its environment, at least:

   ```text
   OKF_IMAGE=ghcr.io/arpablo/okf-bundle-viewer:latest
   OKF_HOST=<subdomain>.<domain>
   OKF_SETUP_TOKEN=<random word>
   ```

   and `OKF_LIBRARY=/app/examples/library.json` to start with the
   examples.
5. Deploy. The service `data-owner` creates `/srv/okf-bundle-viewer` and
   gives it to UID 1000; the log of the project ends with "There is no
   account yet".
6. Create the first admin (step 9), then remove `OKF_SETUP_TOKEN` from
   the environment and deploy again.

An update is the button "Update" of the project: it pulls the newest
image and starts it anew. The tokens of Git sources go into
`sources.env` beside the Compose file of the project, which the Docker
Manager keeps in `/docker/okf-bundle-viewer/`. The browser terminal of
the VPS in hPanel writes it without showing the token:

```bash
read -rsp "Token: " T && printf 'OKF_SOURCE_OKFMONO=%s\n' "$T" > /docker/okf-bundle-viewer/sources.env && chmod 600 /docker/okf-bundle-viewer/sources.env && unset T && echo ok
```

Then "Update" the project. The environment of the project would serve as
well (`env_file` with `.env`), where hPanel lets it be saved; it shows
the tokens in plain text. The backup runs as a service of its own and
needs no terminal.

A browser may fill in a password saved for another subdomain of the same
domain. Type the password of the first admin yourself, and check it by
signing out and in again before removing the setup token.

