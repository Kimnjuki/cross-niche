#!/bin/sh
# Fail closed: refuse to serve if this image is missing deploy proof.
# Prevents Coolify from marking a stale/partial html tree "healthy".
set -eu

HTML_ROOT=/usr/share/nginx/html
BUILD_ID="$HTML_ROOT/build-id.txt"
XBOX="$HTML_ROOT/games/xbox/index.html"
INDEX="$HTML_ROOT/index.html"

if [ ! -f "$BUILD_ID" ]; then
  echo "FATAL: missing $BUILD_ID — refusing to start (stale or incomplete image)" >&2
  exit 1
fi

if ! grep -q '^bust=' "$BUILD_ID"; then
  echo "FATAL: $BUILD_ID has no bust= line" >&2
  cat "$BUILD_ID" >&2 || true
  exit 1
fi

if [ ! -f "$XBOX" ]; then
  echo "FATAL: missing $XBOX" >&2
  exit 1
fi

if ! grep -q "https://www.clarity.ms/tag/vd7rgy7tu7" "$INDEX"; then
  echo "FATAL: index.html missing fixed Clarity full URL (stale build)" >&2
  exit 1
fi

if grep -q "clarity.ms/tag/'+i" "$INDEX"; then
  echo "FATAL: index.html still has Clarity concat tag/'+i (stale build)" >&2
  exit 1
fi

echo "entrypoint-ok bust=$(grep '^bust=' "$BUILD_ID" | head -n1)"
exec nginx -g 'daemon off;'
