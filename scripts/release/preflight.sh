#!/usr/bin/env bash
# Syntax checks and the Asset Workshop gate. Mirrors world.yml › preflight › "Syntax checks before browser work".
# Needs node and python3 only; no network, no browser.
source "$(dirname "$0")/common.sh"

say "Source commit $(source_sha)"
say "Syntax checks"
for file in prototype/world/world.js prototype/world/folkcraft.js prototype/world/places.js prototype/hatch/chart.js \
            prototype/hatch/vendor/GLTFLoader-0.149.0.js prototype/world/test-*.cjs prototype/hatch/test-hatch.cjs; do
  node --check "$file"
done
node --input-type=module --check < server/worker.js
# Byte-compile into a scratch directory so the check leaves no __pycache__ behind in the checkout.
PYTHONPYCACHEPREFIX="$(mktemp -d)" python3 -m py_compile tools/build_site.py prototype/world/build_places.py workshop/workshop.py workshop/geometry.py
echo "syntax ok"

say "Asset Workshop check (every shipped model registered, unchanged since approval, passing)"
python3 workshop/workshop.py check
