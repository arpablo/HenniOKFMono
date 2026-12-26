---
type: Guide
title: Prepare a converter for Docker
description: What a converter or a service has to do so that it runs well in a container, with a Dockerfile of three lines, a health check and the entry for Compose.
tags: [docker, converters, developers]
generated: { by: claude-code/2.1.358, at: "2026-12-26T13:45:00Z" }
---

# What the framework does already

A converter with `runConverter()` is nearly ready for Docker. This table shows
what a container needs, and who takes care of it.

| A container needs | With the framework |
| --- | --- |
| an answer to requests from outside, not only from the same computer | `--host=0.0.0.0` |
| a fixed port | 3390, unless `--port` says otherwise |
| a token, since others can reach it | `OKF_PRODUCER_TOKEN`. Without one the service refuses to start |
| secrets from the environment, not from the command line | all tokens |
| messages on the standard output | everything the converter reports |
| a quick end when Docker stops it | it hears the signal and closes |
| no writing into the source | it only reads |

# What you take care of

- **No path of your computer.** Read everything through `source`. A path such as
  `/Users/anna/terms` does not exist in the container.
- **The settings lie in the source.** Put them into a file beside the data, as
  `csv-okf.json` does. Then the admin mounts one folder and is done. Read it with
  `source.text()`, and a change of it counts as a change of the source.
- **Write nothing beside your code.** The converter runs as a user without
  rights. If you need a file for a moment, take the folder `os.tmpdir()`.
- **Name the bundle.** In the container every source is called `/source`. So do
  not make the id from `source.name` alone. Use the `id` you are given first.

# The Dockerfile

Save this as `Dockerfile` in the folder of your converter, here
`apps/recipes`.

```dockerfile
FROM ghcr.io/arpablo/okf-converters:latest
COPY . own/
ENTRYPOINT ["node", "own/main.mts"]
```

The base image brings Node.js, Git, the packages of the framework and the
health check. Your folder goes in as `own/`, beside them, so the imports of
`@okfmono/...` work. The brackets in `ENTRYPOINT` matter. Without them a shell
stands in between and keeps the signal to stop for itself.

Build it and see whether it answers.

```bash
docker build -t recipes apps/recipes
docker run --rm recipes --help
```

Name a released version in place of `latest` when you give the image to
others. A later change of the framework then reaches you only when you want it.

# When it needs more packages

Put them into a `package.json` in your folder and install them in the image.

```dockerfile
FROM ghcr.io/arpablo/okf-converters:latest
USER root
COPY package.json own/
RUN npm install --prefix own --omit=dev
COPY . own/
USER node
ENTRYPOINT ["node", "own/main.mts"]
```

`USER node` at the end is important. Otherwise the converter would run as
root. Add a file `.dockerignore` with the line `node_modules`, so that the
packages of your computer stay out.

# Try it with a mounted folder

```bash
docker run --rm --name recipes -p 127.0.0.1:3390:3390 \
  -e OKF_PRODUCER_TOKEN=only-for-trying \
  -v "$PWD/apps/recipes/example:/source:ro" \
  recipes serve --source=/source --host=0.0.0.0 --id=recipes
```

In a second terminal, check three things.

```bash
docker inspect -f '{{.State.Health.Status}}' recipes
OKF_SOURCE_TRY=only-for-trying npm run check-source -- http://127.0.0.1:3390/okf/bundles --token-variable OKF_SOURCE_TRY
docker stop recipes
```

The first says `healthy` after a few seconds. The second reads the bundle as
a viewer does. The third should take less than a second. If it takes ten,
your program did not hear the signal, and Docker had to kill it.

# The health check

The base image asks the service once a minute for its list of bundles, with
the token from the environment. An answer 200 is healthy. Everything else is
not, such as 503 while the source is broken.

It expects the port 3390 and the address `/okf/bundles`, which the framework
uses. Leave the port as it is. Inside a container it is in nobody's way.

# What you give the admin

Give the image and this entry for Compose. Then
[Converters in Docker](converters-in-docker.md#a-second-vault-or-table) explains the
rest.

```yaml
services:
  recipes:
    image: <registry>/<owner>/recipes:1.0.0
    command:
      - serve
      - --source=/source
      - --host=0.0.0.0
      - --id=recipes
    environment:
      OKF_PRODUCER_TOKEN: ${OKF_SOURCE_CONVERTERS}
    volumes:
      - <folder>:/source:ro
    restart: unless-stopped
```

The admin's computer may have another processor than yours. This builds for
both kinds and publishes the image.

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t <registry>/<owner>/recipes:1.0.0 --push apps/recipes
```

# A service without the framework

The service of [Write a service](write-a-service.md) needs no base image of the
framework. This is its `Dockerfile`, beside `service.mjs`.

```dockerfile
FROM node:22-bookworm-slim
WORKDIR /app
COPY service.mjs .
ENV HOST=0.0.0.0
USER node
CMD ["node", "service.mjs"]
```

```bash
docker build -t notes-service .
docker run --rm --init -p 127.0.0.1:3390:3390 -e NOTES_TOKEN=<token> -v "$PWD/notes:/app/notes:ro" notes-service
```

What the framework did for you is your task here.

- **Listen on `0.0.0.0`.** A service on `127.0.0.1` answers only inside its
  own container, and the viewer cannot reach it.
- **End when asked.** Node.js as the first program of a container ignores the signal to
  stop. `--init`, or `init: true` in Compose, puts a small program in front
  that passes it on.
- **Ask for the token.** Everyone in the network of the containers can reach
  the service.
