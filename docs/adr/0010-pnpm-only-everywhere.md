# ADR 0010: pnpm only, everywhere, no exceptions

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0006

## Context

Mixed package managers produce competing lockfiles, divergent installs,
and ambiguous documentation. The owner mandates pnpm exclusively.

## Decision

pnpm is the only package manager in every surface of this project:

- `package.json` pins `"packageManager": "pnpm@10.28.0"` and `engines`,
  and a `preinstall` script rejects non-pnpm installs.
- CI uses Corepack to activate the pinned pnpm and runs
  `pnpm install --frozen-lockfile`. No `npm ci`, `npx`, `yarn`, or
  `bun` anywhere, including `pnpm dlx` substitutes in docs.
- README and docs show pnpm commands only.
- Only `pnpm-lock.yaml` may exist. A guard
  (`scripts/check-lockfiles.mjs`, part of `pnpm verify`) fails if
  `package-lock.json` or `yarn.lock` appears.
- Renovate is configured pnpm-aware (it reads `packageManager` and
  respects the 7-day minimum release age from ADR 0006).

Note: `.npmrc` is pnpm's own configuration file name; its presence is
not npm usage.

## Consequences

Contributors need Corepack or a standalone pnpm. Tooling that assumes
npm must be adapted or dropped.

## Alternatives considered

- Allowing npm for one-off commands: rejected, exceptions are how
  stray lockfiles and unpinned installs happen.
