#!/usr/bin/env bash
# Build the site once and record candidate provenance.
# Mirrors world.yml › preflight › "Build the site once and record candidate provenance".
# Output: dist/ (what Wrangler uploads) and $BUNDLE_DIR (the candidate bundle with source-sha and SHA256SUMS).
# Needs network access to download.geonames.org unless PLACES_INPUT_DIR points at the four GeoNames files.
source "$(dirname "$0")/common.sh"

sha="$(source_sha)"
say "Building the site for $sha"
python3 tools/build_site.py
if [ -n "${PLACES_INPUT_DIR:-}" ]; then
  python3 prototype/world/build_places.py --output dist/places-data --input-dir "$PLACES_INPUT_DIR" > "${TMPDIR:-/tmp}/astral-places.log"
else
  python3 prototype/world/build_places.py --output dist/places-data > "${TMPDIR:-/tmp}/astral-places.log"
fi
# Every committed model must ship, byte for byte.
for f in prototype/world/models/*.glb; do cmp "$f" "dist/models/$(basename "$f")"; done

say "Recording the candidate bundle in $BUNDLE_DIR"
rm -rf "$BUNDLE_DIR"
mkdir -p "$BUNDLE_DIR"
cp -a dist/index.html dist/places-data dist/models "$BUNDLE_DIR/"
(
  cd "$BUNDLE_DIR"
  printf '%s\n' "$sha" > source-sha
  find index.html places-data models -type f -print0 | sort -z | xargs -0 sha256sum > SHA256SUMS
  for f in models/*.glb; do grep -Eq "^[0-9a-f]{64}  $f\$" SHA256SUMS; done
  cat source-sha
  cat places-data/manifest.json
  wc -l SHA256SUMS
)
