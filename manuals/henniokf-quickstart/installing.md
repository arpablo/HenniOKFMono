---
type: Guide
title: Installing it
description: Three ways to get the viewer running, from the easiest to the most flexible, and which one to pick.
tags: [quickstart, installation, docker, beginners]
generated: { by: claude-code/2.1.337, at: "2026-12-09T06:15:00Z" }
---

# First: do you need to install anything?

If somebody already runs the viewer and sent you a link, **you are
done**. Open the link in your browser. Installing is the job of one
person per team, the one who will be the admin.

# Pick your way

| Way | Good for | You need | Difficulty |
| --- | --- | --- | --- |
| **A. On a rented server, by clicking** | a team that wants the viewer on the internet | a server with Docker (such as a VPS at Hostinger) and a domain | medium; no typing of commands |
| **B. On your own computer with Docker Desktop** | trying it out alone | Docker Desktop | easy |
| **C. From the source code** | people who like to tinker | Node.js and Git | harder |

> [!TIP]
> Start with way B to look around. Nothing you do there
> touches anybody else, and you can throw it away afterwards.

A few words that come up:

- **Docker** is a program that runs ready-made packages of software,
  called **images**, without installing them the usual way. The viewer
  comes as such an image.
- A **server** is a computer that is always on and reachable from the
  internet. A **VPS** is a rented share of one.
- A **domain** is a web address such as `<subdomain>.<domain>`.

# Way A: on a rented server, by clicking

This is the way described for Hostinger, whose control panel (hPanel)
has a **Docker Manager**. Other providers have similar panels.

1. Rent a VPS with the template **Ubuntu 24.04 with Docker and Traefik**.
   Traefik is the doorman that gives your address its lock icon (HTTPS).
2. At the provider of your domain, point a subdomain at the address of
   the VPS (an `A` record). Your IT person or the provider's help pages
   know how.
3. In hPanel open **VPS → Docker Manager**, create a project named
   `okf-bundle-viewer` from YAML, and paste the file
   `docker/compose.vps.yml` of the repository into it.
4. Add these settings to the project's environment:

   ```text
   OKF_IMAGE=ghcr.io/<github-user>/okf-bundle-viewer:latest
   OKF_HOST=<subdomain>.<domain>
   OKF_SETUP_TOKEN=<a long secret word you make up>
   OKF_LIBRARY=/app/examples/library.json
   ```

   The last line starts the viewer with example bundles, including this
   book. Leave it out to start empty.
5. Click **Deploy**. After a minute, open `https://<subdomain>.<domain>`.

> [!WARNING]
> The setup token is like the master key for the first
> minutes. Make it long and random, keep it to yourself, and remove it
> from the settings once you are admin (see
> [Your first ten minutes](first-ten-minutes.md)).

> [!NOTE]
> If the image is private, the server must log in
> to the image registry once (`docker login ghcr.io`) in the browser
> terminal of hPanel. The **OKF Viewer Manual** describes this and the
> installation with a terminal in detail.

# Way B: on your own computer with Docker Desktop

1. Install **Docker Desktop** from the Docker website and start it.
2. Open a terminal: on Windows **PowerShell**, on a Mac the app
   **Terminal**. Don't panic: you only paste one command.
3. Paste this, replace the placeholders, and press Enter (on Windows,
   put it on one line and leave out the backslashes):

   ```bash
   docker run -d --name okf-bundle-viewer -p 3000:3000 \
     -e OKF_URL=http://localhost:3000 \
     -e OKF_LIBRARY=/app/examples/library.json \
     -e OKF_SETUP_TOKEN=<a long secret word you make up> \
     -v okf-data:/data \
     ghcr.io/<github-user>/okf-bundle-viewer:latest
   ```

4. Open `http://localhost:3000` in your browser.

What the lines mean, in plain words:

| Line | Meaning |
| --- | --- |
| `-p 3000:3000` | make the viewer reachable on your computer at port 3000 |
| `OKF_URL` | the address you will type into the browser |
| `OKF_LIBRARY` | start with the example bundles |
| `OKF_SETUP_TOKEN` | the secret word for becoming the first admin |
| `-v okf-data:/data` | keep accounts and comments in a Docker volume named `okf-data`, so they survive a restart |

To stop it: `docker stop okf-bundle-viewer`. To start it again:
`docker start okf-bundle-viewer`. Docker Desktop also shows the
container with start and stop buttons.

# Way C: from the source code

For this you install Node.js 22 or newer and Git, download the code, and
start a development server with one command, `npm run viewer`. After it
you may give the path of your own bundle or of a folder of bundles:
`npm run viewer -- ../my-bundle`. The **OKF Viewer Manual** explains it
under "Quick install".

# Did it work?

You see a start page with a search field and cards. Click one and read. If you see "no
library is configured", the line with `OKF_LIBRARY` is missing; start
again with it, or add bundles later as admin.

# Next

[Your first ten minutes](first-ten-minutes.md).
