# syntax=docker/dockerfile:1
#
# The bundle viewer as an image. The build context is the root of the
# repository, the file lies under docker/:
#
#   docker/build.sh -t okf-bundle-viewer
#
# The script gives the image its version, commit and build time. Without it the image
# does not know them:
#
#   docker build -f docker/Dockerfile -t okf-bundle-viewer .
#
# What stays out of the context is listed in docker/Dockerfile.dockerignore.
# The data of an instance is never in the image: the data directory is
# mounted (docker/compose.vps.yml).

# --- Build ---
FROM node:22-bookworm AS build
WORKDIR /repo

# The lock file of the workspace with every package.json first, so that a
# change of the code does not invalidate the installed modules.
COPY package.json package-lock.json ./
COPY packages/okf/package.json packages/okf/
COPY packages/okf-producer/package.json packages/okf-producer/
COPY packages/okf-sources/package.json packages/okf-sources/
COPY packages/okf-index/package.json packages/okf-index/
COPY packages/okf-react/package.json packages/okf-react/
COPY packages/okf-plugins/package.json packages/okf-plugins/
COPY packages/okf-scp/package.json packages/okf-scp/
COPY packages/okf-styles/package.json packages/okf-styles/
COPY packages/okf-accounts/package.json packages/okf-accounts/
COPY packages/okf-comments/package.json packages/okf-comments/
COPY packages/okf-embeddings/package.json packages/okf-embeddings/
COPY packages/okf-mcp/package.json packages/okf-mcp/
COPY packages/okf-next/package.json packages/okf-next/
COPY apps/bundle-viewer/package.json apps/bundle-viewer/
# The browsers of Playwright are only for the tests.
# The server has no GPU, so the CUDA libraries of onnxruntime-node stay out.
ENV PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1 NEXT_TELEMETRY_DISABLED=1 ONNXRUNTIME_NODE_INSTALL_CUDA=skip
RUN npm ci

COPY . .
RUN npm run build --workspace=apps/bundle-viewer

# --- Runtime ---
FROM node:22-bookworm-slim AS runtime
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
COPY --from=build /repo/apps/bundle-viewer/.next/standalone/node_modules ./node_modules
COPY --from=build /repo/apps/bundle-viewer/.next/standalone/apps/bundle-viewer/server.js ./apps/bundle-viewer/server.js
COPY --from=build /repo/apps/bundle-viewer/.next/standalone/apps/bundle-viewer/package.json ./apps/bundle-viewer/package.json
COPY --from=build /repo/apps/bundle-viewer/.next/standalone/apps/bundle-viewer/.next ./apps/bundle-viewer/.next
# Scripts and styles for the browser, and the public files: the standalone
# output does not copy them.
COPY --from=build /repo/apps/bundle-viewer/.next/static ./apps/bundle-viewer/.next/static
COPY --from=build /repo/apps/bundle-viewer/public ./apps/bundle-viewer/public

# The seeds of a library: an empty one, the default, and the example bundles.
COPY docker/library.json ./seed/library.json
COPY examples ./examples
COPY faulty-examples ./faulty-examples
# The documentation of the viewer and the specifications, sources of
# examples/library.json.
COPY manuals ./manuals
# The backup as a service of its own (docker/compose.vps.yml).
COPY docker/backup-loop.mjs ./docker/backup-loop.mjs

# The data directory of the instance; whatever is missing below it, the
# application creates at start.
ENV OKF_DATA=/data OKF_LIBRARY=/app/seed/library.json

# The version the image is built from; /status shows it. They come last, so
# that a new commit does not invalidate the cache of the steps before.
ARG VERSION=""
ARG COMMIT=""
ARG BUILT_AT=""
ENV OKF_VERSION=${VERSION} OKF_COMMIT=${COMMIT} OKF_BUILT_AT=${BUILT_AT}

# The container runs as the user node (UID 1000), who owns the data.
RUN mkdir -p /data && chown -R node:node /data
USER node

# server.js reads port and address from the environment. Docker otherwise
# sets HOSTNAME to the id of the container, and the server would listen on
# one address only.
ENV PORT=3000 HOSTNAME=0.0.0.0
EXPOSE 3000
WORKDIR /app/apps/bundle-viewer
CMD ["node", "server.js"]
