# syntax=docker/dockerfile:1
#
# An application of this repository as an image; the bundle library by
# default. The build context is the root of the repository, the file lies
# under docker/:
#
#   docker/build.sh -t okf-bundle-library
#   docker/build.sh --build-arg APP=bundle-viewer -t okf-bundle-viewer
#
# The script gives the image its commit and build time. Without it the image
# does not know its version:
#
#   docker build -f docker/Dockerfile -t okf-bundle-library .
#
# What stays out of the context is listed in docker/Dockerfile.dockerignore.
# The data of an instance is never in the image: the data directory is
# mounted (docker/compose.vps.yml).

ARG APP=bundle-library

# --- Build ---
FROM node:22-bookworm AS build
ARG APP
WORKDIR /repo

# The lock file of the workspace with every package.json first, so that a
# change of the code does not invalidate the installed modules.
COPY package.json package-lock.json ./
COPY packages/okf/package.json packages/okf/
COPY packages/okf-sources/package.json packages/okf-sources/
COPY packages/okf-index/package.json packages/okf-index/
COPY packages/okf-react/package.json packages/okf-react/
COPY packages/okf-styles/package.json packages/okf-styles/
COPY packages/okf-accounts/package.json packages/okf-accounts/
COPY packages/okf-comments/package.json packages/okf-comments/
COPY packages/okf-mcp/package.json packages/okf-mcp/
COPY packages/okf-next/package.json packages/okf-next/
COPY apps/bundle-viewer/package.json apps/bundle-viewer/
COPY apps/bundle-library/package.json apps/bundle-library/
# The browsers of Playwright are only for the tests.
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 NEXT_TELEMETRY_DISABLED=1
RUN npm ci

COPY . .
RUN npm run build --workspace=apps/${APP}

# --- Runtime ---
FROM node:22-bookworm-slim AS runtime
ARG APP
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1

# git fetches Git sources; the slim image has neither git nor the
# certificates for https.
RUN apt-get update \
 && apt-get install -y --no-install-recommends git ca-certificates \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app
# Only the server of the standalone output of Next.js (next.config.ts,
# `output: "standalone"`): the modules it does not bundle, better-sqlite3
# among them, the server and its bundles. The output also traces source
# files and tests of the application; those stay out.
COPY --from=build /repo/apps/${APP}/.next/standalone/node_modules ./node_modules
COPY --from=build /repo/apps/${APP}/.next/standalone/apps/${APP}/server.js ./apps/${APP}/server.js
COPY --from=build /repo/apps/${APP}/.next/standalone/apps/${APP}/package.json ./apps/${APP}/package.json
COPY --from=build /repo/apps/${APP}/.next/standalone/apps/${APP}/.next ./apps/${APP}/.next
# Scripts and styles for the browser, and the public files: the standalone
# output does not copy them.
COPY --from=build /repo/apps/${APP}/.next/static ./apps/${APP}/.next/static
COPY --from=build /repo/apps/${APP}/public ./apps/${APP}/public

# The seeds of a library: an empty one, the default, and the example bundles.
COPY docker/library.json ./seed/library.json
COPY examples ./examples

# The data directory of the instance; whatever is missing below it, the
# application creates at start.
ENV OKF_DATA=/data OKF_LIBRARY=/app/seed/library.json

# The version the image is built from; /status shows it. They come last, so
# that a new commit does not invalidate the cache of the steps before.
ARG COMMIT=""
ARG BUILT_AT=""
ENV OKF_COMMIT=${COMMIT} OKF_BUILT_AT=${BUILT_AT} APP=${APP}

# The container runs as the user node (UID 1000), who owns the data.
RUN mkdir -p /data && chown -R node:node /data
USER node

# server.js reads port and address from the environment. Docker otherwise
# sets HOSTNAME to the id of the container, and the server would listen on
# one address only.
ENV PORT=3000 HOSTNAME=0.0.0.0
EXPOSE 3000
WORKDIR /app/apps/${APP}
CMD ["node", "server.js"]
