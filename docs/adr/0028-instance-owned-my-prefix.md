# ADR 0028: Instance-owned paths are any top-level `my-*` path

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0026, ADR 0007
- Amends: ADR 0026 (the English-guard exemption and the
  instance-owned reservation)

## Context

ADR 0026 reserved exactly one instance-owned directory, `my-docs/`,
and exempted exactly that tree from the English-only guard. In
practice an instance accumulates more than documents: owner-specific
assets, exports, and scratch spaces have the same two properties as
`my-docs/` - upstream must never touch them, and their content is the
owner's, in the owner's language. Reserving and exempting one
directory at a time repeats the same decision for every new need.

## Decision

- The instance-owned reservation generalizes from `my-docs/` to
  **any top-level path whose first segment starts with `my-`** (for
  example `my-docs/`, `my-assets/`, `my-notes.md`). The template
  ships `my-docs/` as the canonical example and never adds, edits, or
  deletes anything under any `my-*` path after an instance is
  generated.
- The English-only guard (`scripts/check-english.mjs`) exempts every
  `my-*` top-level path, replacing the single `my-docs/` entry. The
  exemption test is the first path segment, so nested content is
  covered and template files are never exempted by accident.
- ADR 0026's contract otherwise stands: instance ADRs keep their own
  numbering inside an instance-owned tree, and nothing under a `my-*`
  path is read by the application or the build.

## Consequences

One rule covers every current and future instance-owned space, with
no guard or documentation change needed when an owner adds a new
one. The cost is discipline in the template itself: the `my-` prefix
is permanently reserved, so template features must never be named
`my-*`. That is a small price - the prefix reads naturally as
owner-personal, which is exactly the signal the reservation needs.

## Alternatives considered

- Keep exempting directories one at a time (status quo after
  ADR 0026): rejected; each new instance-owned space would need its
  own ADR and guard change, which guarantees the rule lags behind
  real use.
- A single configurable exemption list in the guard: rejected; a list
  is per-repository configuration that upstream syncs would fight
  over, while the prefix rule is identical in the template and every
  instance.
- Exempt by file marker or front-matter: rejected; invisible in
  listings, easy to forget, and does nothing for the merge-collision
  half of the problem.
