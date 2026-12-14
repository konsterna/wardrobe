# ADR 0008: Management code as item identity; outfits reference codes only

- Status: Accepted
- Date: 2026-12-14

## Context

Items are labelled physically (including for spare-button storage), and
duplicates of the same product must be distinguishable as individual
items. Outfits are combinations, not copies of item data.

## Decision

Every item has an 8-character management code: 2 brand letters, 2
category letters, 4 digits (for example `MSOT7301`), modelled as a
branded type parsed at the boundary. The code is the item's identity and
must be unique. Outfits store only weekday plus a list of management
codes; all display data is resolved from the item register at build
time. A code reference that does not resolve fails the build (ADR 0002).

## Consequences

Renaming or repricing an item in the spreadsheet updates every outfit
that uses it. Two physical copies of one product are two items with two
codes (serials distinguish them in the register).

## Alternatives considered

- Embedding item snapshots in outfits: rejected, snapshots drift from
  the register.
- Database-style surrogate IDs: rejected, the code must stay human
  readable on a physical label.
