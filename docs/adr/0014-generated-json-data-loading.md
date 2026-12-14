# ADR 0014: Generated JSON file as the app-side data boundary

- Status: Accepted
- Date: 2026-12-14

## Context

The build-time script (ADR 0002) and the Next.js app need a hand-off
format. Importing a gitignored generated file directly would break
typechecking on a fresh clone before generation runs.

## Decision

The generator writes `src/data/generated/wardrobe-data.json`
(gitignored). The server-side loader (`src/lib/load-wardrobe.ts`) reads
that file with `node:fs` during prerendering, parses the `unknown` JSON
through the same domain parsers used for CSV, and falls back to the
committed sample data when the file is absent. Client components never
import the loader; they receive resolved, serializable props.

## Consequences

A fresh clone typechecks and builds with sample data. Generated data is
validated twice (at generation and at load), so a hand-edited JSON file
cannot smuggle invalid state into a page.

## Alternatives considered

- Environment-variable data injection: rejected, size limits and opaque
  encoding.
- Committing the generated JSON: rejected by ADR 0002 and ADR 0007.
