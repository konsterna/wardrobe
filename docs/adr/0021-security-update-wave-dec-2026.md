# ADR 0021: December 2026 security update wave (Next patch line, Vitest 4, targeted overrides)

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0006, ADR 0011, ADR 0016
- Supersedes: the pinned versions in ADR 0011 where they conflict
  (next, react, react-dom, vitest, @vitest/coverage-v8,
  eslint-plugin-functional)

## Context

Dependabot reported 52 advisories against the initial dependency set
(5 critical, 19 high, 28 moderate/low). The maintainer directed:
update to the latest versions wherever possible, and eliminate every
Critical and High that remains. All updates stay inside the supply
chain policy of ADR 0006 (exact pins, Takumi registry, 7-day minimum
release age), so "latest" means the newest release that has passed
the quarantine.

## Decision

- **next 15.5.9 -> 15.5.29** (newest 15.5.x past quarantine). Clears
  all 35 Next advisories, including 3 critical RCEs, and pulls the
  bundled postcss/sharp forward.
- **vitest and @vitest/coverage-v8 3.2.7 -> 4.1.12.** The tinypool
  criticals and the @vitest/mocker issues are only fixed in the 4.x
  line, so this major upgrade is security-driven. Vitest 4 counts v8
  branches more strictly; coverage was restored by adding tests
  (tests/parse-coverage.test.ts), never by lowering thresholds.
- **react / react-dom 19.2.0 -> 19.2.9**, **eslint-plugin-functional
  9.0.5 -> 10.0.1**, **@types/node -> 24.19.4** (ADR 0019 follow-up).
- **Targeted pnpm overrides** for transitive dependencies that no
  direct update can move:
  - `postcss` -> 8.5.34: Next 15.5.29 still bundles an older postcss
    with 2 High advisories (arbitrary file read, path traversal).
  - `deepmerge-ts` -> 8.0.2: eslint-plugin-functional depends on
    ^7.1.5, whose line carries a High stack-exhaustion advisory;
    the override is verified by the lint gate passing.
  Overrides are a last resort per dependency, recorded here, and must
  be removed when the upstream dependency range catches up.

## Consequences

`pnpm audit` reports zero known vulnerabilities at every severity
after this wave. The branch coverage gate is stricter in effect than
before (95.29% total after the new tests). Future Dependabot/Renovate
cycles repeat this pattern: newest quarantined versions first,
overrides only with an ADR note.

## Alternatives considered

- Staying on Vitest 3 and overriding tinypool alone: rejected; the
  mocker advisories also require 4.x, and two overrides are worse
  than one justified major upgrade.
- Lowering the coverage threshold for Vitest 4's new counting:
  rejected; the gate exists to force tests, and the missing branches
  were testable parser paths.
- Waiting for Next to bundle postcss >= 8.5.23: rejected; 2 High
  advisories stay open in the meantime.
