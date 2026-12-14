# ADR 0012: Hand-rolled CSV parser in the pure core

- Status: Accepted
- Date: 2026-12-14

## Context

Spreadsheet data arrives as CSV (ADR 0002) and must be parsed at the
system boundary into strict domain types (Parse, Don't Validate). The
CSV shape is small and fixed: quoted fields, embedded commas, doubled
quotes, CRLF or LF endings.

## Decision

Implement a small RFC 4180 subset parser as a pure function in
`src/data/csv.ts`, returning `Result<ReadonlyArray<ReadonlyArray<string>>, CsvError>`,
plus row parsers in `src/data/parse.ts` that build branded domain types
and return `Result` values with discriminated-union errors. No CSV
library is added.

## Consequences

One less dependency in the supply chain (ADR 0006), and parsing rules
are specified by unit tests written before the implementation. Truly
exotic CSV (embedded newlines inside quotes is supported; comments and
ragged rows are errors) fails the build with a named error.

## Alternatives considered

- Papa Parse: a good library, but its untyped, exception-adjacent API
  would need a wrapper as large as the parser itself for this fixed
  shape.
