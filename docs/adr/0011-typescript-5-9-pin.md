# ADR 0011: Pin TypeScript 5.9.x and Next.js 15.5.x

- Status: Accepted
- Date: 2026-12-14

## Context

Version choice is constrained twice: typescript-eslint did not support
TypeScript 7.x in the owner's previous project (lint failed outright),
and the 7-day registry quarantine (ADR 0006) makes the newest releases
unavailable anyway. Next.js 16 was days old at build time.

## Decision

Pin TypeScript 5.9.3, Next.js 15.5.9, React 19.2.0, ESLint 9.39.5,
typescript-eslint 8.74.0, and Vitest 3.2.7, all exact. Revisit the
Next.js and TypeScript majors only through a new ADR once
typescript-eslint support and the quarantine window allow them.

## Consequences

Lint, typecheck, tests, and build are verified working together on this
exact set. Upgrades are deliberate, recorded events, not drift.

## Alternatives considered

- Latest everything: rejected, unverified combinations have already
  cost a broken lint setup once.
