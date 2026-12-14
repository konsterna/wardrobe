# ADR 0027: Cloudflare Access configuration managed as code

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0004, ADR 0018

## Context

The private instance is served by Cloudflare Pages and must be gated
by Cloudflare Access with a Google identity provider (ADR 0004):
an Access application covering the production `pages.dev` hostname
and the wildcard preview hostnames, plus an allow policy for the
owner's email address. Clicking this up in the Cloudflare dashboard
is unauditable and unreproducible: nothing records what was set, a
mis-click silently widens or locks access, and every regenerated
instance starts from memory. This repository already manages GitHub
rulesets as code for exactly the same reasons (ADR 0018).

The configuration also touches personal values - the account ID, the
allowed email addresses, the Google OAuth client secret - which must
never be committed to any repository, public or private-by-accident.

## Decision

- Manage the Access setup as code, mirroring ADR 0018: a config file
  is the source of truth for the non-secret shape, and
  `scripts/cloudflare-access.mjs` applies it through the Cloudflare
  API with `export` (print live state, emails masked), `check`
  (fail on drift), and `apply` (create or update) subcommands. It
  runs from the owner's environment only, never from CI.
- The tracked file is `infra/cloudflare-access.example.json`, with
  placeholder values only. The real config,
  `infra/cloudflare-access.json`, is gitignored and exists only in
  the private instance.
- Secrets and personal values are never in config or code. At apply
  time the script reads `CLOUDFLARE_API_TOKEN` and
  `CLOUDFLARE_ACCOUNT_ID` from the environment, the policy's allowed
  addresses from `ACCESS_ALLOWED_EMAILS` (comma-separated), and -
  only when a Google identity provider has to be created -
  `GOOGLE_OAUTH_CLIENT_ID` and `GOOGLE_OAUTH_CLIENT_SECRET`. Output
  masks email addresses (`a***@example.com`); the token is never
  printed.
- The managed objects are: one self-hosted Access application
  covering the configured hostnames, and one allow policy whose
  include rules are the listed emails and whose require rules demand
  the Google identity provider. The Google OAuth client itself is
  created manually in the Google Cloud Console; the script registers
  or reuses the corresponding identity provider in Cloudflare.
  Policies the script does not own are reported as drift by `check`
  but never deleted by `apply`.
- The operator runbook lives in `docs/cloudflare-access.md`.

## Consequences

The gate that protects the private instance is reviewable, diffable,
and reproducible on a regenerated instance by copying one JSON file
and running one command. The cost: applying requires the owner to run
the script with a scoped API token, and the Cloudflare API's
normalization of applications and policies can surface cosmetic drift
in `check` until the live state is exported and compared once.

## Alternatives considered

- Dashboard (manual) setup: rejected; unauditable, unreproducible,
  and the original problem this ADR addresses.
- Terraform (Cloudflare provider): rejected; its state file would
  hold the personal configuration this decision keeps out of every
  repository, and it adds a second toolchain to manage a handful of
  API objects - the same reasoning as ADR 0018.
- Pulumi: rejected for the same state and toolchain reasons as
  Terraform.
