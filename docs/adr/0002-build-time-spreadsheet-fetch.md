# ADR 0002: Build-time spreadsheet fetch with sample-data fallback

- Status: Accepted
- Date: 2026-12-14

## Context

The owner registers items in a spreadsheet, which is the single register.
The site must rebuild from that register, but the public repository must
never contain real data or the spreadsheet URL.

## Decision

A build-time script (`scripts/generate-data.ts`) fetches CSV exports:

- `SPREADSHEET_CSV_URL` for items, `SPREADSHEET_OUTFITS_CSV_URL` for
  outfits. Both are secrets of the private instance only (ADR 0003).
- When a variable is absent, the script falls back to the committed
  English sample data in `src/data/sample.ts`.
- Output is written to `src/data/generated/wardrobe-data.json`, which is
  listed in `.gitignore` and never committed.
- Fetched or generated data is parsed into strict domain types at the
  boundary (ADR 0012). Invalid data, duplicate codes, or an outfit that
  references a non-existent item code fail the build.

## Consequences

The public demo builds and runs with sample data and no secrets. The
private instance rebuilds with real data by setting two secrets. A bad
spreadsheet edit breaks the build loudly instead of publishing bad data.

## Alternatives considered

- Runtime fetching from the browser: rejected, it would expose the
  spreadsheet URL in client code.
- Committing exported data: rejected, real data must never enter the
  public repository (ADR 0007).
