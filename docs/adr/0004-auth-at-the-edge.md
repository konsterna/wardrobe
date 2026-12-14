# ADR 0004: Authentication at the edge with Cloudflare Access

- Status: Accepted
- Date: 2026-12-14

## Context

The private instance shows real wardrobe data and must only be reachable
by the owner. A static site (ADR 0001) has no server to run auth code,
and auth code inside client JavaScript protects nothing because the
static files themselves would still be fetchable.

## Decision

Deploy to Cloudflare Pages and protect the private instance with
Cloudflare Access (Google sign-in, allow-list of one account). Access
must cover the production domain, the `*.pages.dev` domain, and preview
deployments. The application contains no authentication code.

## Consequences

Data protection is exactly as strong as the Access configuration, which
is an owner-side account step. The public demo needs no Access.

## Alternatives considered

- In-app Google sign-in: rejected, it cannot protect static assets.
- Google App Engine with IAP: rejected as over-provisioned for static
  hosting; it would also break the static-only premise of ADR 0001.
