# Cloudflare Access runbook

The private instance is gated by Cloudflare Access with Google
sign-in (ADR 0004). The configuration is managed as code (ADR 0027):
`infra/cloudflare-access.json` is the source of truth and
`scripts/cloudflare-access.mjs` applies it. This runbook is the
operator procedure. Everything runs in the owner's environment -
never in CI.

## Prerequisites

- A Cloudflare account with the instance's Pages project, and the
  Zero Trust free plan enabled (Cloudflare dashboard, Zero Trust
  section). Note your Zero Trust **team name**; it appears in your
  Access login URL as `https://<team>.cloudflareaccess.com`.
- A Cloudflare API token with Access edit permissions (Zero Trust
  Access: Apps and Policies - Edit, and Access: Identity Providers -
  Edit), scoped to the account. You also need the account ID.
- A Google OAuth client, created once by hand in the Google Cloud
  Console (APIs & Services, Credentials, OAuth client ID, type
  "Web application"). Register this authorized redirect URL on it:

  ```text
  https://<team>.cloudflareaccess.com/cdn-cgi/access/callback
  ```

  Keep the client ID and client secret for the apply step; they are
  passed through the environment and never written to a file in this
  repository.

## Configure

1. Copy the example config and fill in the non-secret values (Pages
   project name, the application display name, the hostnames the
   application must cover - the production `pages.dev` hostname and
   the `*.pages.dev` wildcard for previews - session duration, and
   the Google identity provider's display name):

   ```bash
   cp infra/cloudflare-access.example.json infra/cloudflare-access.json
   ```

   `infra/cloudflare-access.json` is gitignored. Do not force-add it.

2. Export the environment for this shell session:

   ```bash
   export CLOUDFLARE_API_TOKEN=...        # token from the prerequisites
   export CLOUDFLARE_ACCOUNT_ID=...       # Cloudflare account ID
   export ACCESS_ALLOWED_EMAILS=you@example.com  # comma-separated if several
   ```

## Check, then apply

```bash
pnpm access:check   # diffs the live state against the config; exits non-zero on drift
pnpm access:apply   # creates or updates the IdP, application, and policy
pnpm access:export  # prints the live state (emails masked) for inspection
```

On the first apply, if no Google identity provider exists in the
account yet, also export `GOOGLE_OAUTH_CLIENT_ID` and
`GOOGLE_OAUTH_CLIENT_SECRET` (from the OAuth client above); the
script creates the identity provider and prints the redirect URL
Cloudflare generated, which must match the one registered in the
Google Cloud Console.

`check` also reports policies on the application that the script does
not own. `apply` never deletes those; remove them in the dashboard if
they are not wanted.

Email addresses are personal data: they live only in
`ACCESS_ALLOWED_EMAILS`, and the script's output shows them masked
(`a***@example.com`). The API token is never printed.
