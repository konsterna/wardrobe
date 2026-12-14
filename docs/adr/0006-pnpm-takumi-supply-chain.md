# ADR 0006: pnpm with Takumi Guard supply-chain pinning

- Status: Accepted
- Date: 2026-12-14

## Context

Dependency supply-chain risk is a real threat, and this project follows
the owner's standing TypeScript supply-chain rules.

## Decision

Use pnpm only, routed through the Flatt Security Takumi Guard registry
(`registry=https://npm.flatt.tech/` in `.npmrc`, which is pnpm's own
config file). Enforce a 7-day minimum release age
(`minimum-release-age=10080`), exact versions (`save-exact=true`),
`ignore-scripts=true`, and frozen lockfile installs. Only
`pnpm-lock.yaml` may exist.

## Consequences

Newly published package versions are unavailable for 7 days, which
occasionally means pinning a slightly older release (see ADR 0011).
Installs are reproducible from the committed lockfile.

## Alternatives considered

- The public npm registry without quarantine: rejected, it removes the
  cooling-off period that blunts compromised releases.
- npm or yarn: rejected, see ADR 0010.
