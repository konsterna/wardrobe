# ADR 0001: Static Next.js export, no server

- Status: Accepted
- Date: 2026-12-14

## Context

The wardrobe dashboard is read-only for visitors. It needs no dynamic
server features, user accounts of its own, or write APIs.

## Decision

Use Next.js (App Router) with `output: 'export'`. No API routes, no
Server Actions, no database, and no in-app authentication. Every page is
prerendered to static files at build time.

## Consequences

Hosting is a static file deploy (see ADR 0004). Data must be resolved at
build time (see ADR 0002). Interactive elements are limited to client
leaf components that receive already-resolved data as props.

## Alternatives considered

- Server-rendered Next.js: rejected, it adds hosting cost and operations
  for zero dynamic benefit.
- A plain Vite SPA: rejected, we lose Next.js prerendering and the
  portfolio value of the App Router model.
