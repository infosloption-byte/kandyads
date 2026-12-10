#!/bin/sh
set -eu
if [ -n "${RAILWAY_SERVICE_ID:-}" ]; then
  if [ "${RAILWAY_VOLUME_MOUNT_PATH:-}" != "/data" ] || [ "${WEBSITE_MEDIA_DIR:-}" != "/data/website-media" ]; then
    echo "Attach Railway volume at /data and set WEBSITE_MEDIA_DIR=/data/website-media" >&2
    exit 1
  fi
  mkdir -p /data/website-media
  if [ "$(id -u)" = "0" ]; then
    chown node:node /data /data/website-media
    chmod 0750 /data/website-media
  fi
fi
if [ "$(id -u)" = "0" ]; then
  exec gosu node "$@"
fi
exec "$@"
