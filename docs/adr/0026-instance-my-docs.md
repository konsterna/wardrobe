# ADR 0026: A reserved instance-owned `my-docs/` directory

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0003, ADR 0007

## Context

An instance generated from this template (ADR 0003) accumulates
owner-specific material over time: operational runbooks with real
values, migration notes, and decisions that apply only to that
instance. Today there is no safe place for any of it. Files added
under `docs/` or `docs/adr/` sit inside the template-managed tree, so
an upstream sync can collide with them on file names, and instance
ADR numbers collide with the template's sequence whenever both sides
add a record. Owner documents may also be written in the owner's own
language and may contain operational detail that must never appear in
the public template - both of which the English-only guard (ADR 0007)
currently forbids anywhere except the locale dictionaries.

## Decision

- Reserve a top-level **`my-docs/`** directory as instance-owned. The
  template ships exactly one file there, `my-docs/README.md`, which
  states the contract, and never adds, edits, or deletes anything
  under `my-docs/` again. Because upstream never touches the tree,
  instance documents kept there cannot conflict with upstream merges.
- Instance ADRs may live under `my-docs/` (for example
  `my-docs/adr/0001-....md`) with their own numbering, fully separate
  from the template's `docs/adr/` sequence.
- The English-only guard (`scripts/check-english.mjs`) exempts
  `my-docs/**`, the same way it already exempts `src/i18n/locales/`.
  Owners may write instance documents in their own language.
- Nothing under `my-docs/` is read by the application, the build, or
  any guard other than the exemption above.

## Consequences

Instances gain a versioned, sync-proof home for operational documents
and decisions, in any language, with zero ongoing template
maintenance. The cost: the public template carries one directory it
must discipline itself never to touch again, and content in `my-docs/`
is invisible to the template's documentation conventions (no
indexing, no link checks) - acceptable for owner-private material.
Private operational values still do not belong in any git repository
unless the instance repository is private (ADR 0003 already requires
the instance to be private).

## Alternatives considered

- A `docs/private/` folder inside `docs/`: rejected; it stays under
  the template-managed tree and inside the English guard's scope, so
  both the collision and the language problems remain.
- A separate documentation repository: rejected; it splits the
  instance's record away from the instance itself, and the documents
  that matter most (per-instance runbooks and decisions) are exactly
  the ones that should be versioned alongside the instance they
  describe.
- Gitignored local-only documents: rejected; unversioned notes are
  lost on a machine change and cannot be reviewed or restored.
