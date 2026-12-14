# ADR 0022: Explicit minimal GITHUB_TOKEN permissions in every workflow

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0009, ADR 0017

## Context

CodeQL default setup reported `actions/missing-workflow-permissions`
(Medium, CWE-275) for both workflows: neither limited the permissions
of the automatic `GITHUB_TOKEN`, so each job ran with the repository's
default (permissive) token scope. Both workflows only read the
repository (checkout) plus call external services with their own
secrets (Codecov tokenless upload, Cloudflare via its API token).

## Decision

Every workflow declares a top-level permissions block granting the
least privilege its jobs need, currently:

```yaml
permissions:
  contents: read
```

in both `verify.yml` and `deploy.yml`. Any future step that needs a
broader scope (for example OIDC `id-token: write`) must widen the
block explicitly in the same change, with the reason stated in the
commit message.

## Consequences

The CodeQL alerts close on the next scan, and a compromised or
misbehaving action in either workflow gets a read-only token. The
Deploy workflow's Cloudflare credentials are unaffected (they are
repository secrets, not token scopes).

## Alternatives considered

- Per-job permissions blocks: rejected for now; both workflows have a
  single job, so a top-level block is simpler and equally tight. Split
  per job when a second job with different needs appears.
- Dismissing the alerts as false positives: rejected; the default
  token scope is genuinely broader than needed.
