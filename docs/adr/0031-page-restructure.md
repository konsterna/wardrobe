# ADR 0031: Page restructure - search merges into items, home gains a selection model

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0023, ADR 0024, ADR 0030
- Supersedes: the routing part of ADR 0013 (three separate views)

## Context

The site had three routes: `/` listed every season's outfits
stacked on one long page, `/items/` listed the register, and
`/search/` duplicated the register behind a code search box. The
long home page made finding one day's outfit a scroll exercise,
and the search route split one job (find an item) across two
pages. The register's real shape (ADR 0024) is a three-axis space -
season, weekday, purpose - which maps naturally onto selection
controls rather than a stacked list.

## Decision

- Routes consolidate to two: `/` (outfits) and `/items/`. The
  `/search/` route is removed; navigation links to it are removed.
- Home selection model: season is an exclusive segmented control
  (MUI `ToggleButtonGroup`), weekday is a set of tabs (scrollable
  on mobile), and purpose is an exclusive segmented control for the
  selected weekday, rendered only when that weekday has more than
  one purpose; with exactly one purpose it appears as a heading
  label above the cards.
- Selection state is client-side, with deterministic defaults: the
  first season in calendar order that has outfits, that season's
  first weekday (Monday first) that has outfits, and that weekday's
  first purpose in first-seen order. The grouping and clamping
  logic is pure and unit-tested (`src/lib/outfit-selection.ts`);
  changing a level re-clamps the levels below it.
- The items page integrates the former search: a search field
  matching management code, brand, and name (case-insensitive),
  category filter chips including "all", and a status select
  including "all". Filtering is a pure function
  (`src/lib/filter-items.ts`) over query + category + status, with
  a localized empty state when nothing matches.
- Item display still funnels through the single `ItemCard`
  component, and the data flow (generated JSON, code registry,
  outfits format v2) is unchanged: this ADR is presentation and
  client state only.

## Consequences

Each page does one job: the home page answers "what do I wear on
this day", the items page answers "find and inspect an item". The
old stacked home page and the separate search page are gone, so
deep links to `/search/` break - acceptable for a template whose
private instance is the only real deployment, and the items page
is a superset of the old search. All UI strings for the new
controls go through the typed dictionaries (ADR 0005); the removed
search-page strings are deleted from every locale.

## Alternatives considered

- Keep `/search/` and add filters to it as well: rejected; two
  item-finding pages would drift, and the register page is the
  natural home for its own search.
- Show all seasons stacked with anchor navigation: rejected; it
  keeps the scroll problem and duplicates what the selection
  controls express directly.
- Put the selection in the URL query string: rejected for now;
  the static export has no shareable-state requirement, and
  client state keeps the pages as plain static files. It can be
  revisited without changing the selection model.
