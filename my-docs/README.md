# my-docs - instance-owned documents

This directory belongs to the **owner of an instance** generated from
the wardrobe template. It is the one place in the repository that is
yours, not the template's.

## The contract

- The template ships this README and nothing else here. After an
  instance is generated, the template **never adds, edits, or deletes
  any file under `my-docs/`** again. Upstream syncs therefore never
  conflict with the documents you keep here.
- Anything instance-specific belongs here: operational notes,
  runbooks with real values, migration logs, and your own decisions.
- Instance ADRs may live here with their own numbering, for example
  `my-docs/adr/0001-example.md`. That numbering is independent of the
  template's records in `docs/adr/`; the two sequences never collide.
- Content under `my-docs/` is **exempt from the English-only rule**
  (ADR 0007, ADR 0026). Write in your own language. The verify guard
  skips this directory.
- The same ownership and exemption apply to **any top-level path
  whose name starts with `my-`** (ADR 0028), for example
  `my-assets/` or `my-notes.md`. Create new `my-*` paths freely; the
  template will never touch them either.
- Nothing here is read by the application or the build. It is
  documentation for the instance owner only.

See [ADR 0026](../docs/adr/0026-instance-my-docs.md) for the decision
record.
