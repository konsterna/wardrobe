# ADR 0017: Pin GitHub Actions to full-length commit SHAs, with an actions lockfile

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0006, ADR 0009, ADR 0015, ADR 0016

## Context

The workflows referenced actions by mutable tags (`actions/checkout@v4`,
`actions/setup-node@v4`, `codecov/codecov-action@v5`). A tag can be
re-pointed by its publisher, so a tag reference does not identify the
code that actually runs with this repository's secrets and permissions.
The tags in use were also behind the current releases.

## Decision

- Every `uses:` in `.github/workflows/` is pinned to a **full-length
  40-character commit SHA**, with a trailing `# <version>` comment that
  records the release the SHA belongs to. Tag and branch references are
  forbidden.
- The pinned set is recorded in **`.github/actions.lock.yaml`** (the
  actions lockfile): action, release version, and commit SHA. Updating
  an action means updating the lockfile and the workflow reference in
  the same commit.
- `scripts/check-action-pins.mjs` runs in `pnpm verify` and fails when:
  a `uses:` ref is not a full-length SHA, a SHA or version comment does
  not match the lockfile, an action has no lockfile entry, or a lockfile
  entry is no longer used.
- Current pins: `actions/checkout` v7.0.1, `actions/setup-node` v7.2.0,
  `codecov/codecov-action` v7.1.1 (SHAs in the lockfile).
- Renovate manages these references with `pinDigests: true` for the
  `github-actions` manager, so update pull requests keep the full-SHA
  form (ADR 0016).
- The repository setting "Require actions to be pinned to a full-length
  commit SHA" is enabled by the owner in GitHub Settings, so GitHub
  itself also rejects unpinned actions. The in-repo guard exists so the
  rule is checked locally and in the template's forks/instances even
  before that setting is seen.

## Consequences

The exact action code that runs in CI is fixed and auditable; a
re-pointed tag cannot change CI behavior silently. Updates become
deliberate, lockfile-mediated changes reviewed like dependency updates.
The cost is a small amount of ceremony per action update, automated in
part by Renovate.

## Alternatives considered

- Tag pinning (`@v4`): rejected; mutable and does not identify the code
  that runs.
- Major-version SHA pinning without a lockfile: rejected; nothing in the
  repo then records which release a SHA belongs to, and drift between
  workflows goes unnoticed. The lockfile plus the verify guard closes
  both gaps.
- Third-party pinning tools (pinact, ratchet): not adopted for now; the
  action set is three entries, and the lockfile + guard cover the same
  invariant with no extra dependency. Revisit if the action set grows.
