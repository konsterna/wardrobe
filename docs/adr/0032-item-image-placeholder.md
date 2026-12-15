# ADR 0032: Items without an image show a monotone SVG placeholder

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0023, ADR 0030
- Supersedes: the no-placeholder part of ADR 0023

## Context

ADR 0023 decided that an item without an `imagePath` renders no
image and no placeholder. That was tolerable in the old list
layout, but the Material Design 3 card grid (ADR 0030) depends on
uniform cards: a fixed-aspect media area on every card is what
keeps a row of cards vertically aligned and equal in height.
Cards that collapse their media area break the rhythm and make
imaged and image-less items look like different kinds of thing.

## Decision

- Every card renders the same fixed 4:3 media area. When the item
  has an `imagePath`, the area shows the image (unchanged from
  ADR 0023: per-code file, `next/image`, unoptimized).
- When it does not, the area shows a placeholder: a neutral
  garment-hanger line illustration drawn as an inline React SVG
  component (`ItemImagePlaceholder`), stroked in a theme neutral
  tone (`text.disabled`), with no external asset and no text, so
  it stays locale-neutral and works in both color schemes.
- `ItemCard` remains the single display funnel; the placeholder is
  part of the card, not a per-page concern. The rest of ADR 0023
  (file layout, naming, sharing between serial copies) is
  unchanged.

## Consequences

Card geometry is uniform across the register, so grids align
regardless of image coverage, and registering an image later is
purely additive - the card does not change shape. The placeholder
carries no information beyond "no image registered", which is the
honest signal; it deliberately shows no item name or code, since
both already appear in the card body.

## Alternatives considered

- Keep the ADR 0023 behavior (no media area): rejected; it breaks
  the card grid's vertical alignment that ADR 0030 is built on.
- A generated raster placeholder image shared by all items:
  rejected; an extra asset to version and serve, and a flat color
  block reads as a loading state rather than an intentional
  placeholder.
- Category-specific placeholder illustrations: rejected as
  decoration without information; one neutral mark is calmer and
  cheaper to maintain.
