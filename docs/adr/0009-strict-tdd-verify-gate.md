# ADR 0009: Strict TDD and the pnpm verify merge gate

- Status: Accepted
- Date: 2026-12-14

## Context

The owner's coding conventions require verifiable, type-driven
development: tests first, failure confirmed before implementation, and
no completion claim without a passing gate.

## Decision

Follow strict TDD (RED, GREEN, REFACTOR) for domain logic. The single
merge gate is `pnpm verify`: typecheck, lint, unit tests with at least
80 percent coverage on domain logic, the English-only guard (ADR 0007),
the lockfile guard (ADR 0010), and a full static build. GitHub Actions
runs the same gate on pull requests and on `main`.

## Consequences

Every change lands with the same evidence. The gate is slower than a
bare build, which is accepted as the cost of a portfolio-grade claim.

## Alternatives considered

- Tests after implementation: rejected, it cannot demonstrate RED and
  tends to test the implementation instead of the specification.
