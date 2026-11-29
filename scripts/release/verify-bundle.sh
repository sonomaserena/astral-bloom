#!/usr/bin/env bash
# Verify the candidate bundle belongs to the checked-out commit and is intact, then (with --install)
# place exactly those bytes in dist/. Mirrors "Verify and install the exact candidate bundle",
# which world.yml and deploy.yml run before every bundled test lane and before deploying.
source "$(dirname "$0")/common.sh"

install=0
[ "${1:-}" = "--install" ] && install=1
sha="$(source_sha)"
[ -d "$BUNDLE_DIR" ] || die "no candidate bundle at $BUNDLE_DIR; run scripts/release/build.sh first"

(
  cd "$BUNDLE_DIR"
  test "$(cat source-sha)" = "$sha" || { echo "bundle was built from $(cat source-sha), not $sha" >&2; exit 1; }
  grep -Ex '[0-9a-f]{64}  index\.html' SHA256SUMS
  grep -Ex '[0-9a-f]{64}  places-data/manifest\.json' SHA256SUMS
  for f in models/*.glb; do grep -Eq "^[0-9a-f]{64}  $f\$" SHA256SUMS; done
  find index.html places-data models -type f -print0 | sort -z | xargs -0 sha256sum | cmp - SHA256SUMS
  sha256sum --check --strict SHA256SUMS >/dev/null
) || die "candidate bundle failed its integrity check"
echo "bundle integrity ok for $sha"

if [ "$install" = 1 ]; then
  rm -rf dist
  install -D -m 0644 "$BUNDLE_DIR/index.html" dist/index.html
  cp -a "$BUNDLE_DIR/places-data" "$BUNDLE_DIR/models" dist/
  (cd dist && sha256sum --check --strict "$BUNDLE_DIR/SHA256SUMS" >/dev/null)
  echo "installed the verified bundle in dist/"
fi
