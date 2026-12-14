# ADR 0005: Typed, exhaustive i18n for UI labels only

- Status: Accepted
- Date: 2026-12-14

## Context

UI labels must be localizable into English, Japanese, Simplified
Chinese, and Korean, switchable from a site config file. Item and outfit
data (names, colors, notes) is content, not UI text, and is not
translated.

## Decision

Dictionaries are TypeScript modules under `src/i18n/`. The English
dictionary is the source of truth: `Messages = typeof en`. Every other
locale is declared as `Messages`, so a missing or extra key is a compile
error. The active locale is selected in `src/config/site.ts`
(`siteConfig.locale`), defaulting to `en`. Lookup goes through an
exhaustive `switch` with `assertNever`.

## Consequences

Adding a label means adding it to all four dictionaries before the build
passes. The private instance can switch to Japanese by changing one
config value. No i18n runtime library is needed (ADR 0013).

## Alternatives considered

- JSON message files: rejected, they give no compile-time exhaustiveness.
- A runtime i18n library (next-intl, react-i18next): rejected, routing
  based locale switching conflicts with a single static export, and the
  label set is small and fixed.
