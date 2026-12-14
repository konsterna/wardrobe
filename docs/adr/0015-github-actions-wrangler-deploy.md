# ADR 0015: GitHub Actions verify gate and conditional Wrangler deploy

- Status: Accepted
- Date: 2026-12-14

## Context

Deployment targets Cloudflare Pages (ADR 0004). The public repository
has no Cloudflare secrets and its CI must stay green; the private
instance has them. Deploy tooling must stay inside the pnpm-only rule
(ADR 0010), so `wrangler` is a pinned devDependency invoked through
`pnpm exec`, never a one-off download command.

## Decision

Two workflows:

- `verify.yml`: on pull requests and pushes to `main`, activate pnpm
  via Corepack, `pnpm install --frozen-lockfile`, then `pnpm verify`.
- `deploy.yml`: on pushes to `main` and manual dispatch, run the same
  gate, then deploy `out/` with
  `pnpm exec wrangler pages deploy` only when the
  `CLOUDFLARE_API_TOKEN` secret exists; otherwise the deploy step is
  skipped and the job succeeds. `CLOUDFLARE_ACCOUNT_ID` is provided as
  a secret or variable in the private instance only.

## Consequences

The public demo repository proves buildability without credentials.
The private instance deploys automatically once its secrets are set.
Cloudflare Access configuration remains a manual owner step (ADR 0004).

## Alternatives considered

- Cloudflare Pages Git integration: rejected for the private instance,
  because the Actions route keeps one identical, auditable pipeline for
  both repositories and keeps spreadsheet fetching inside Actions
  secrets.
