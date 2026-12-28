---
type: Guide
title: On a server with Docker
description: From an empty server to a viewer with its own address and a certificate, with Docker, Compose and Traefik.
tags: [installation, docker, traefik, server, vps]
generated: { by: claude-code/2.1.358, at: "2026-12-28T09:55:00Z" }
---

# What you get

At the end the library answers at `https://<subdomain>.<domain>`, you are
its admin, and a daily backup runs. Text in angle brackets stands for your
own value. Everything runs as `root` on the server unless a step says
otherwise.

# What you need

- **A server**, such as a VPS, with Docker and Docker Compose 2.24 or newer.
  One with an ARM processor needs the image of a
  [release](choosing.md#the-docker-image).
- **A domain** whose DNS you can change.
- **A terminal** with SSH on your computer.

# Step 1, prepare the server

1. Choose Ubuntu 24.04 with Docker as the operating system. At Hostinger it
   is the template "Ubuntu 24.04 with Docker" in hPanel. Choosing a template
   reinstalls the server and deletes what is on it.
2. Connect with `ssh root@<ip-address>` and check the versions.

   ```bash
   docker --version
   docker compose version
   ```

3. Open only the ports 22, 80 and 443 in the firewall. Port 3000 of the
   container stays closed, because only Traefik talks to it.
4. Bring the system up to date with `apt update && apt upgrade -y`.

# Step 2, point the domain at the server

Create these records at the provider of your domain.

| Type | Name | Value |
| --- | --- | --- |
| `A` | `<subdomain>` | the IPv4 address of the server |
| `AAAA` | `<subdomain>` | the IPv6 address, if it has one |

After a few minutes `nslookup <subdomain>.<domain>` on your computer names
the address of the server. Traefik gets no certificate before that.

# Step 3, get the files

The server needs only the folder `docker/` of the repository. A clone is the
simplest way.

```bash
git clone https://github.com/arpablo/HenniOKFMono.git /opt/okf-bundle-viewer
```

# Step 4, write the settings

```bash
cd /opt/okf-bundle-viewer
cp docker/vps.env.example docker/.env
chmod 600 docker/.env
nano docker/.env
```

| Variable | Value |
| --- | --- |
| `OKF_IMAGE` | the image, `ghcr.io/arpablo/okf-bundle-viewer:latest` or a version in place of `latest` |
| `OKF_HOST` | `<subdomain>.<domain>`, without `https://` |
| `OKF_SETUP_TOKEN` | a random word for the first admin, from `openssl rand -hex 32` |
| `OKF_LIBRARY` | leave it out for an empty library, or name [a library of the image](start-configuration.md#the-libraries-in-the-image) |

These are enough for the start. [All settings](../reference/settings.md) lists
the rest. A line that is switched on in `docker/compose.vps.yml` comes before
the same name in `docker/.env`.

> [!WARNING]
> Whoever reads `docker/.env` knows the tokens. Keep it at `chmod 600`, on
> the server only, and never commit it.

# Step 5, Traefik

[Traefik](https://traefik.io) takes the requests on the ports 80 and 443,
fetches the certificate from Let's Encrypt and passes each request to the
right container. See whether one runs already.

```bash
docker ps --format '{{.Names}}  {{.Image}}' | grep -i traefik
```

**No Traefik yet.** Start the one of the repository. It needs your address
for notices about the certificates in `docker/.env`, as `ACME_EMAIL`.

```bash
docker network create traefik-proxy
docker compose -f docker/compose.traefik.yml --env-file docker/.env up -d
```

Its names are the defaults of the viewer, so nothing else is to be set.

**A Traefik runs already.** The viewer needs three of its names. Put the name
of its container in place of `<traefik>`.

```bash
docker inspect <traefik> --format '{{range $n, $_ := .NetworkSettings.Networks}}{{$n}} {{end}}'
docker inspect <traefik> --format '{{join .Args " "}}' | tr ' ' '\n' | grep -E 'entrypoints|certresolver'
```

The first command names the network. The second names the entry points, such
as `--entrypoints.websecure.address=:443` for `websecure`, and the resolver,
such as `--certificatesresolvers.letsencrypt.acme...` for `letsencrypt`. When
a file configures Traefik, look there. Write the names into `docker/.env`
where they differ from the defaults.

| Variable | Default |
| --- | --- |
| `TRAEFIK_NETWORK` | `traefik-proxy` |
| `TRAEFIK_ENTRYPOINT` | `websecure` |
| `TRAEFIK_CERTRESOLVER` | `letsencrypt` |

# Step 6, start and check

```bash
docker compose -f /opt/okf-bundle-viewer/docker/compose.vps.yml up -d
docker logs okf-bundle-viewer
```

The log ends with "There is no account yet: create the first admin on the
page /sign-in with the setup token."

Compose starts three services. `data-owner` hands the data directory to
UID 1000 and ends, so "Exited (0)" is right. `okf-bundle-viewer` is the
viewer. `backup` writes a [daily backup](../running/backup.md).

```bash
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/
curl -s -o /dev/null -w '%{http_code}\n' https://<subdomain>.<domain>/status
```

200 for `/` and 307 for `/status`, which sends a guest to sign in, mean that
everything runs. Right after the start a 502 only says that it is too early.
[Troubleshooting](../running/troubleshooting.md) explains other answers.

# Step 7, the first admin

Create [the first admin](first-admin.md). Then empty
`OKF_SETUP_TOKEN` in `docker/.env` and run the command `up -d` of step 6
again.
