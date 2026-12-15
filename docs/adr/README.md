# Architecture Decision Records

This project is ADR-driven. Every significant decision is recorded here
before or alongside the implementation it governs. An accepted ADR is
never edited; a changed decision is recorded as a new ADR that
supersedes the old one.

Use [template.md](template.md) for new records. Number sequentially.

| ADR | Title | Status |
| --- | --- | --- |
| [0001](0001-static-nextjs-export.md) | Static Next.js export, no server | Accepted |
| [0002](0002-build-time-spreadsheet-fetch.md) | Build-time spreadsheet fetch with sample-data fallback | Accepted |
| [0003](0003-template-repo-private-instance.md) | Public template repository, private instance | Accepted |
| [0004](0004-auth-at-the-edge.md) | Authentication at the edge with Cloudflare Access | Accepted |
| [0005](0005-typed-exhaustive-i18n.md) | Typed, exhaustive i18n for UI labels only | Accepted |
| [0006](0006-pnpm-takumi-supply-chain.md) | pnpm with Takumi Guard supply-chain pinning | Accepted |
| [0007](0007-english-only-public-deliverables.md) | English-only public deliverables, locale-file exception | Accepted |
| [0008](0008-management-code-identity.md) | Management code as item identity; outfits reference codes only | Superseded by 0025 |
| [0009](0009-strict-tdd-verify-gate.md) | Strict TDD and the pnpm verify merge gate | Accepted |
| [0010](0010-pnpm-only-everywhere.md) | pnpm only, everywhere, no exceptions | Accepted |
| [0011](0011-typescript-5-9-pin.md) | Pin TypeScript 5.9.x and Next.js 15.5.x | Accepted |
| [0012](0012-hand-rolled-csv-parser.md) | Hand-rolled CSV parser in the pure core | Accepted |
| [0013](0013-no-ui-or-i18n-libraries.md) | No UI framework, CSS, or i18n runtime libraries | Superseded by 0030 |
| [0014](0014-generated-json-data-loading.md) | Generated JSON file as the app-side data boundary | Accepted |
| [0015](0015-github-actions-wrangler-deploy.md) | GitHub Actions verify gate and conditional Wrangler deploy | Accepted |
| [0016](0016-github-apps-renovate-codecov-socket.md) | GitHub Apps - Renovate, Codecov, and Socket | Accepted |
| [0017](0017-full-sha-action-pinning.md) | Pin GitHub Actions to full-length commit SHAs, with an actions lockfile | Accepted |
| [0018](0018-rulesets-as-code.md) | Repository rulesets managed as code | Accepted |
| [0019](0019-node-24-runtime-pin.md) | Pin the Node.js runtime to the latest 24.x LTS | Accepted |
| [0020](0020-dependabot-actions-and-security.md) | Dependabot for GitHub Actions and security updates; Renovate keeps npm | Accepted |
| [0021](0021-security-update-wave-dec-2026.md) | December 2026 security update wave (Next patch line, Vitest 4, targeted overrides) | Accepted |
| [0022](0022-workflow-token-permissions.md) | Explicit minimal GITHUB_TOKEN permissions in every workflow | Accepted |
| [0023](0023-item-image-assets.md) | Item images as per-code files in the serving repository | Accepted (no-placeholder part superseded by 0032) |
| [0024](0024-outfit-season-and-purpose.md) | Outfits gain season and purpose axes (format v2) | Accepted |
| [0025](0025-extensible-code-types.md) | Extensible code types - shape-only grammar, fixed categories, a type registry | Accepted |
| [0026](0026-instance-my-docs.md) | A reserved instance-owned `my-docs/` directory | Accepted |
| [0027](0027-cloudflare-access-as-code.md) | Cloudflare Access configuration managed as code | Accepted |
| [0028](0028-instance-owned-my-prefix.md) | Instance-owned paths are any top-level `my-*` path | Accepted |
| [0029](0029-onetime-pin-first.md) | One-time PIN sign-in first, Google optional | Accepted |
| [0030](0030-mui-material-design-3.md) | Adopt MUI with a Material Design 3 visual language | Accepted |
| [0031](0031-page-restructure.md) | Page restructure - search merges into items, home gains a selection model | Accepted |
| [0032](0032-item-image-placeholder.md) | Items without an image show a monotone SVG placeholder | Accepted |
| [0033](0033-static-json-api.md) | A static JSON API generated at build time | Accepted |
