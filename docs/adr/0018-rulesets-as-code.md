# ADR 0018: Repository rulesets managed as code

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0009, ADR 0015, ADR 0017

## Context

Branch protection for `main` is configured as a GitHub **ruleset**
(default-branch target: no deletions, no force pushes, linear history,
signed commits, pull request required with squash-only merges and
resolved conversations, and the `verify` status check required and
up to date; the repository-admin role bypasses so the maintainer's
Git Data API pushes keep working). Click-configured settings drift
silently, are invisible in review, and would have to be recreated by
hand in every instance generated from this template.

GitHub exposes rulesets through the REST API as JSON documents, so the
configuration can live in the repository like any other code.

## Decision

- The ruleset's source of truth is **`.github/rulesets/main.json`** in
  this repository, containing exactly the document the API accepts.
- `scripts/rulesets.mjs` manages it with three subcommands:
  `export` (print the live ruleset), `check` (fail on drift between
  the live ruleset and the file), and `apply` (create, or update in
  place). It runs in the owner's environment with a token supplied via
  the `GH_TOKEN` environment variable (for example
  `GH_TOKEN=$(gh auth token)`); the token is never printed, committed,
  or used in CI.
- Changes to branch protection are made by editing the JSON, reviewing
  the diff like code, and running `apply`. UI edits are treated as
  drift and are overwritten by the next `apply` (or adopted by
  exporting them back into the file).
- Settings that are not rulesets (merge-method toggles, the
  full-length-SHA requirement for actions, code-security features) are
  out of scope for this file; they are documented in the README/skill
  as owner-side settings. The template's instances re-apply the same
  JSON after generation.

## Consequences

Branch protection is reviewable, versioned, reproducible across
template instances, and restorable after accidental UI changes. The
cost: applying requires the owner to run one command with an admin
token, and `check` compares the API's normalized document, so purely
cosmetic server-side normalization can show as drift until exported
once.

## Alternatives considered

- Terraform (`github_repository_ruleset`): rejected for a single
  repository; it adds a state backend and a second toolchain to keep
  one JSON document in sync.
- Applying from CI on every push: rejected; it would require a
  repository-administration token inside CI, which is a far larger
  privilege than anything else in this project's automation.
- UI-only configuration: rejected; not reviewable, not reproducible,
  and silently lost when an instance is generated from the template.
