# ADR 0029: One-time PIN sign-in first, Google optional

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0004, ADR 0027
- Amends: ADR 0027 (the identity provider the Access setup uses)

## Context

ADR 0027 manages the private instance's Cloudflare Access setup as
code, with a Google identity provider as the sign-in method (ADR
0004). The Google path has a manual prerequisite that sits outside
the code: before the first `apply` can create the provider, the
owner must hand-create an OAuth client in the Google Cloud Console,
register Cloudflare's redirect URL on it, and keep its client ID and
secret ready in the environment. That is the heaviest single step in
bringing a private instance up.

Cloudflare Zero Trust also ships a built-in one-time PIN identity
provider (type `onetimepin`): it exists in every account, needs no
external registration, and signs the user in with a code emailed to
their address. The owner wants the private instance running with the
least setup now.

## Decision

- Default to the built-in one-time PIN provider. The Access config
  (ADR 0027) gains a required `identityProvider` field with two
  values, `onetimepin` and `google`; the tracked example config uses
  `onetimepin`.
- In one-time PIN mode the script only looks the provider up - it
  never creates an identity provider and never reads the
  `GOOGLE_OAUTH_*` variables. The desired application restricts
  `allowed_idps` to the PIN provider, and the allow policy keeps its
  email include rules with no `login_method` requirement.
- Google mode keeps the ADR 0027 behavior exactly (find-or-create
  the Google provider, `googleIdpName` required in the config,
  `login_method` required on the policy). Switching providers is a
  config change plus, for Google, the one-time OAuth client
  creation - never a rewrite.

## Consequences

A private instance can be gated with zero external setup: copy the
config, set three environment variables, run `check` and `apply`.
Sign-in becomes an emailed code instead of a Google account picker -
acceptable for a single-user private instance, and the email-based
policy rules are unchanged, so the allow-list means the same thing
in both modes. The cost is one more mode for the script's drift
detection to model (application `allowed_idps` in PIN mode, policy
`login_method` in Google mode), covered by unit tests for both.

## Alternatives considered

- Stay Google-only (the ADR 0027 status quo): rejected for now; the
  OAuth client setup is real work that buys a single user nothing
  over an emailed code, and it blocks the first deployment.
- Support both providers permanently with no default: rejected; the
  example config should show the recommended simple path, and a
  default is what a regenerated instance copies.
