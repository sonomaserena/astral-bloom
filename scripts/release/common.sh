# Shared helpers for the release scripts. Source this file; do not run it.
# These scripts run the same checks as .github/workflows/world.yml and deploy.yml,
# so a release can be built, verified and deployed without GitHub Actions.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
cd "$ROOT"

# Where the candidate bundle lives between steps (world.yml used $RUNNER_TEMP/release-bundle).
BUNDLE_DIR="${BUNDLE_DIR:-$ROOT/.release/bundle}"
# The production Worker's public address (deploy.yml's $base).
LIVE_BASE="${LIVE_BASE:-https://astral-bloom.neptune-archives.workers.dev}"
# Wrangler major version used by the existing deploy workflow.
WRANGLER="${WRANGLER:-npx --yes wrangler@3}"
# Playwright version the GitHub workflows install when none is present.
PLAYWRIGHT_VERSION="${PLAYWRIGHT_VERSION:-1.51.1}"

say()  { printf '\n==> %s\n' "$*"; }
die()  { printf '\nERROR: %s\n' "$*" >&2; exit 1; }
note() { printf 'note: %s\n' "$*"; }

# The commit being built. Workers Builds injects WORKERS_CI_COMMIT_SHA and GitHub injects GITHUB_SHA;
# either way it must equal what is actually checked out.
source_sha() {
  local head expected
  head="$(git rev-parse HEAD)"
  expected="${WORKERS_CI_COMMIT_SHA:-${GITHUB_SHA:-$head}}"
  [ "$head" = "$expected" ] || die "checked-out commit $head is not the commit this build was started for ($expected)"
  printf '%s\n' "$head"
}

require_clean_tree() {
  # Untracked files under ignored paths (dist/, .release/) are fine; anything else is not.
  local dirty
  dirty="$(git status --porcelain --untracked-files=normal)"
  [ -z "$dirty" ] || die "working tree has uncommitted changes; verification must describe a commit exactly:
$dirty"
}
