# ADR 0024: Outfits gain season and purpose axes (format v2)

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0002, ADR 0005, ADR 0008, ADR 0014
- Supersedes: the outfits section of `docs/data-format.md` as written
  for format v1 (the items format is unchanged)

## Context

The outfits format v1 identified an outfit by weekday alone
(`weekday,itemCodes,note`). Real usage does not fit that model: the
owner's register holds 36 outfit variations - 4 seasons, each with
5 weekday outfits plus several weekend outfits that differ by what
the day is for (a live show, a day at home, and so on). Under v1
those rows collide on the weekday key and cannot be represented at
all. Purposes are also not a weekend-only idea: the owner wants a
purpose settable on any weekday (a weekday can be a hiking day).

## Decision

- The outfits CSV format becomes v2, with header
  `season,weekday,purpose,itemCodes,note`. The generated JSON
  boundary (ADR 0014) carries the same fields.
- `season` is a closed union in the domain:
  `winter | spring | summer | autumn`. The seasons are fixed by the
  calendar, so an enum is honest, and the home page groups by season
  in calendar order. Season names are UI labels and are localized
  like weekday names (ADR 0005).
- `purpose` is a branded, free-form, non-empty string in the domain
  (`Purpose`). It is data defined by the register owner - examples
  are `standard`, `live`, `hiking` - settable on any weekday, shown
  as-is, and never localized. The public template fixes no list of
  purposes.
- (`season`, `weekday`, `purpose`) identifies an outfit. Duplicate
  combinations are a parse error in both the CSV parser and wardrobe
  validation.
- The home page groups outfits by season (only seasons present are
  shown), orders by weekday Monday-first within a season, keeps
  first-seen order between purposes sharing a weekday, and shows
  each outfit's purpose as a visible label.
- Format v1 is rejected outright (its header lacks `season`, so it
  fails as a missing column). It was never populated with real data,
  so no migration or compatibility shim is warranted.

## Consequences

All 36 real variations become representable, and the template's
demo data shows both axes (winter weekdays, a Saturday `live`
outfit, a summer Sunday `hiking` outfit). The spreadsheet owner
must re-export the outfits sheet in v2 shape; the items sheet is
untouched. Grouping and ordering live in the pure domain core
(`groupOutfitsBySeason`), so the view stays a thin rendering of a
tested function.

## Alternatives considered

- Purpose as a closed enum (for example `standard | live | hiking`):
  rejected; the set of purposes is the owner's, not the template's,
  and fixing it in a public template would be too specific. A new
  purpose would need a code change instead of a spreadsheet edit.
- Encoding season and purpose in the `note` field: rejected; the
  values would not be queryable, grouping and duplicate detection
  would be string guessing, and the note is meant for free text.
- Keeping v1 compatibility (treating v1 rows as some default
  season): rejected; v1 was never populated with real data, and a
  guessed default season would silently misplace outfits.
- A separate outfits file per season: rejected; it multiplies the
  spreadsheet exports and secrets for no gain over a column.
