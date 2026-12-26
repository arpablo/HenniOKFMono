#!/bin/sh
#
# Starts a converter of the image docker/Dockerfile.converters. The first
# word names it, the rest goes on to its command line:
#
#   run.sh obsidian serve --source /source --host 0.0.0.0

main="/app/apps/$1-okf/src/main.ts"
if [ -z "$1" ] || [ ! -f "$main" ]; then
  echo "Name a converter first: csv or obsidian. Then serve or publish with its options." >&2
  exit 2
fi
shift
# exec, so that the converter itself hears when Docker stops the container.
exec node --disable-warning=ExperimentalWarning "$main" "$@"
