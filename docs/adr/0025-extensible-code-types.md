# ADR 0025: Extensible code types - shape-only grammar, fixed categories, a type registry

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0002, ADR 0008
- Supersedes: ADR 0008 (its code-format decision; its identity
  decisions are carried forward unchanged below)

## Context

ADR 0008 fixed the management code as 2 brand letters, 2 category
letters, and 4 digits, and the implementation read the middle segment
as a closed set - `OT`, `TP`, `BT`, `FT`, `AC` - tied one-to-one to
the category enum. Real registers do not fit that set. The owner's
register distinguishes shirts, polo shirts, knits, cardigans, and
T-shirts (`SH`, `PO`, `KN`, `CD`, `TS`), trousers (`PT`) from generic
bottoms, and caps (`CP`) from generic accessories; the distinctions
are written on the physical labels. Under the closed set, adopting
such a register forces a choice between changing the app for every
new type and rewriting the codes themselves, which loses information
and desynchronizes the app from the labels. Brand letters proliferate
the same way.

What does not proliferate is the set of categories an item can be
grouped under - outerwear, tops, bottoms, footwear, accessories.
Grouping, filtering, and display need that set closed; the code
segments do not.

## Decision

- The code grammar validates shape only: exactly 2 uppercase letters
  (brand), 2 uppercase letters (type), 4 digits. Any letters are
  accepted for either segment; the brand segment has no registry at
  all.
- The category enum stays fixed
  (`outerwear | tops | bottoms | footwear | accessories`), and the
  items CSV `category` column remains the authoritative category of
  every item.
- A type registry in `src/config/code-types.ts` maps type letters to
  the category they imply. It ships with the five coarse types
  (`OT`, `TP`, `BT`, `FT`, `AC`) and the fine-grained types
  (`SH`, `PO`, `KN`, `CD`, `TS` to tops; `PT` to bottoms; `CP` to
  accessories). Adding a type later is adding one entry.
- Consistency rule, enforced when an item row is parsed: if the
  item's type letters are registered and the registered category
  differs from the item's `category` column, the row is a parse
  error (`category-mismatch`, naming the code and both categories).
  If the type letters are not registered, the item is accepted and
  the `category` column governs, so a register can adopt a new type
  before the registry knows about it.
- ADR 0008's remaining decisions stand unchanged: the code is the
  item's identity and must be unique, and outfits store codes only.

## Consequences

Registers with fine-grained type letters load without code changes
or lossy conversion, and the labels on physical items stay the
single source of truth for codes. The consistency rule turns the
registry into a typo check between two columns the register already
maintains; it caught a real case immediately - the sample data's
tapered trousers carried `TP` (tops) over a `bottoms` category, and
the sample code was corrected to `NBBT3102`. The cost is that a
registered type can no longer be reused for a different category:
doing so is exactly the disagreement the rule exists to reject, and
the escape hatch is choosing unregistered letters. Category-driven
grouping is unaffected, because the category never comes from the
code.

## Alternatives considered

- Keeping the closed type set: rejected; it blocks every new type
  behind an app change or forces lossy code conversion, which is
  the problem above.
- Deriving the category from the type letters and dropping the
  `category` column: rejected; register sheets already carry an
  authoritative category column, and unregistered type letters would
  have no category at all under derivation.
- Free-form category strings: rejected; grouping and filtering need
  a closed set, and a typo in a free-form category would silently
  create a new group instead of failing the build.
