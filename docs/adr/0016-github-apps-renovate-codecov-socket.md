# ADR 0016: GitHub Apps - Renovate, Codecov, and Socket

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0006, ADR 0009, ADR 0010, ADR 0015

## Context

Three GitHub Apps are installed on this repository by the owner:
Renovate (dependency update pull requests), Codecov (coverage
reporting), and Socket for GitHub (supply-chain risk signals on pull
requests). Each must be reflected in the repository without weakening
the pnpm-only and supply-chain rules.

## Decision

- Renovate is configured in `renovate.json`: it manages the pnpm
  lockfile, pins exact versions (`rangeStrategy: "pin"`), and enforces
  the same 7-day minimum release age as `.npmrc`
  (`minimumReleaseAge: "7 days"`, with internal checks enforced).
  Renovate never switches the package manager.
- Codecov is configured in `codecov.yml`. CI uploads the Vitest v8
  coverage report with the Codecov GitHub Action in tokenless mode;
  this is a public repository, so no Codecov token secret is required
  or configured. Coverage upload never fails the verify gate.
- Socket for GitHub needs no repository configuration; it is noted in
  the README so reviewers know its pull-request comments are expected.

## Consequences

Dependency updates arrive as reviewable Renovate pull requests that
still pass through the `pnpm verify` gate (ADR 0009). Coverage is
visible on Codecov as portfolio evidence. Socket adds a second
supply-chain signal next to the Takumi Guard quarantine (ADR 0006).

## Alternatives considered

- Dependabot: rejected in favor of Renovate, which handles the pnpm
  lockfile and minimum-release-age semantics directly.
- Requiring a Codecov token: rejected, tokenless upload is supported
  for public repositories and keeps secrets out of the public repo
  (ADR 0003).
