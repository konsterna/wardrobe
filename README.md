# Wardrobe

[![Verify](https://github.com/konsterna/wardrobe/actions/workflows/verify.yml/badge.svg)](https://github.com/konsterna/wardrobe/actions/workflows/verify.yml)
[![codecov](https://codecov.io/gh/konsterna/wardrobe/graph/badge.svg)](https://codecov.io/gh/konsterna/wardrobe)

A static wardrobe dashboard: weekday outfits and an individually
tracked item register with integrated code search and filters.
Built with Next.js and exported as plain static files - no server,
no database, no in-app authentication.

## Architecture

- **Static export only** - Next.js App Router with `output: 'export'`
  ([ADR 0001](docs/adr/0001-static-nextjs-export.md)).
- **Build-time data** - a script fetches spreadsheet CSV exports from
  secret environment variables and falls back to committed sample data;
  generated data is gitignored and never committed
  ([ADR 0002](docs/adr/0002-build-time-spreadsheet-fetch.md),
  [ADR 0014](docs/adr/0014-generated-json-data-loading.md)).
  See [docs/data-format.md](docs/data-format.md) for the CSV format.
- **Type-driven domain** - items are identified by an 8-character
  management code (branded type); outfits reference codes only and are
  resolved against the register at build time
  ([ADR 0008](docs/adr/0008-management-code-identity.md)). Parsing is
  Parse-Don't-Validate with `Result` types and exhaustive matching.
- **Typed i18n** - UI labels (never data) are localizable into English,
  Japanese, Simplified Chinese, and Korean. The English dictionary is
  the source type; a missing key in any locale is a compile error
  ([ADR 0005](docs/adr/0005-typed-exhaustive-i18n.md)). The active
  locale is set in `src/config/site.ts`.
- **Design** - MUI with a Material Design 3 (Material You) visual
  language: tonal surface cards, light and dark schemes following
  the system preference, and a mobile-first layout (bottom
  navigation on small screens, top app bar on larger ones)
  ([ADR 0030](docs/adr/0030-mui-material-design-3.md)). The home page
  selects outfits by season, weekday, and purpose; the items page
  integrates search and category/status filters; the former
  `/search/` route is gone
  ([ADR 0031](docs/adr/0031-page-restructure.md)). Items without a
  registered image show a monotone SVG placeholder so cards align
  ([ADR 0032](docs/adr/0032-item-image-placeholder.md)).
- **Hosting** - Cloudflare Pages, with authentication at the edge via
  Cloudflare Access on the private instance
  ([ADR 0004](docs/adr/0004-auth-at-the-edge.md),
  [ADR 0015](docs/adr/0015-github-actions-wrangler-deploy.md)).
- **Static JSON API** - the register is also published as build-time
  generated JSON under `/api/v1/` (`wardrobe.json`, `items.json`,
  `outfits.json`, `meta.json`), self-describing so an LLM can read
  it raw from a pasted URL ([ADR 0033](docs/adr/0033-static-json-api.md)).
  See [docs/api.md](docs/api.md).

All significant decisions are recorded as
[Architecture Decision Records](docs/adr/README.md).

## This repository is a template

This public repository contains code, tests, docs, and fictional sample
data only ([ADR 0003](docs/adr/0003-template-repo-private-instance.md)).
To run your own instance:

1. Click **Use this template** and create a **private** repository.
2. In the private repository, add Actions secrets:
   - `SPREADSHEET_CSV_URL` - CSV export URL of your items sheet.
   - `SPREADSHEET_OUTFITS_CSV_URL` - CSV export URL of your outfits sheet.
   - `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` - for deployment.
3. Protect the deployed site with Cloudflare Access (one-time PIN
   sign-in by default, Google sign-in optional, email allow-list -
   [ADR 0029](docs/adr/0029-onetime-pin-first.md)).
   Cover the production domain, the `*.pages.dev` domain,
   and preview deployments. The Access configuration is managed as
   code ([ADR 0027](docs/adr/0027-cloudflare-access-as-code.md)):
   copy `infra/cloudflare-access.example.json` to
   `infra/cloudflare-access.json` (gitignored), fill in the
   non-secret values, and run `pnpm access:check` / `pnpm access:apply`
   with the secrets in environment variables. See the
   [runbook](docs/cloudflare-access.md).
4. Optionally set `siteConfig.locale` in `src/config/site.ts`.
5. Keep the private instance in sync by adding this repository as an
   `upstream` remote and pulling; keep the private code diff at zero.

## Development

Prerequisites: Node.js 24.24.0 (pinned in `.node-version`,
[ADR 0019](docs/adr/0019-node-24-runtime-pin.md)) and pnpm (activated
via Corepack, pinned by `packageManager` in `package.json`). pnpm is the only package manager
used in this project ([ADR 0010](docs/adr/0010-pnpm-only-everywhere.md)).

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm dev        # local development (sample data)
pnpm verify     # the full gate: typecheck, lint, tests + coverage,
                # English-only and lockfile guards, static build
pnpm build      # static export into out/
```

Dependencies are fetched through the Takumi Guard registry with a
7-day minimum release age and exact versions
([ADR 0006](docs/adr/0006-pnpm-takumi-supply-chain.md)). Renovate keeps
dependencies current under the same rules; Codecov publishes coverage;
Socket for GitHub adds supply-chain signals on pull requests
([ADR 0016](docs/adr/0016-github-apps-renovate-codecov-socket.md)).

## Repository layout

```text
src/domain/    Pure domain types and rules (codes, validation, search)
src/data/      CSV/JSON boundary parsers and sample data
src/i18n/      Typed UI dictionaries: en (source), ja, zh, ko
src/config/    Site configuration (active locale)
src/lib/       Data loading, display formatting, the pure
               selection/filter models behind the client UI, and
               the static JSON API builders (src/lib/api/)
src/theme.ts   MUI theme: Material Design 3 palettes and schemes
src/components/ MUI components; server pages plus client islands
               (app shell, outfit browser, item browser)
src/app/       App Router pages (outfits, items)
scripts/       Build-time data generation and verify guards
docs/adr/      Architecture Decision Records
infra/         Cloudflare Access config (example tracked, real config gitignored)
my-docs/       Instance-owned documents; the template never touches it (ADR 0026)
tests/         Vitest suites (strict TDD, ADR 0009)
```

## License

MIT
