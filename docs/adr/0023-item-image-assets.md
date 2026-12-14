# ADR 0023: Item images as per-code files in the serving repository

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0001, ADR 0003, ADR 0008, ADR 0014

## Context

Items carry an `imagePath` value in the data (ADR 0014), but no view
rendered it. The site is a static export with no server and no upload
flow (ADR 0001), so item images need a storage convention that works
with plain static hosting, keeps the public template free of real
data (ADR 0003), and reuses the management code as the identity it
already is (ADR 0008).

## Decision

- Item images live in the serving repository at
  `public/images/items/<CODE>.jpg`: JPEG, one image per management
  code. Serial copies of the same product share the code's image,
  because they are the same product tracked as individual items.
- The `imagePath` data value is the site-root-absolute path
  `/images/items/<CODE>.jpg`. Data generation and parsing do not
  check that the file exists; the build never depends on it.
- The public template ships fictional sample images only for its
  sample items. A private instance registers its own real or
  generated images in its own repository under the same layout, so
  the code diff between template and instance stays zero.
- Views render the image through `next/image` (unoptimized, per the
  static export configuration) only when `imagePath` is present.
  When it is absent, no image and no placeholder is shown. The alt
  text is the item's name, which is data, not a UI label, so it adds
  no i18n keys.

## Consequences

Images are served as ordinary static assets by the same host as the
site, versioned together with the code and data that reference them.
Registering an image is a file drop plus an `imagePath` value in the
spreadsheet; removing one is the reverse. The repository grows with
each registered image, which is acceptable at the scale of a
personal register.

## Alternatives considered

- External image hosting: rejected; it adds another account and
  another privacy surface for a personal register, and splits the
  assets from the site that serves them.
- Images embedded in the spreadsheet: rejected; a spreadsheet is
  not a file store, and its CSV export cannot carry image files to
  the build.
- Per-serial images: rejected; serial copies are the same product,
  so a second image per copy adds storage and bookkeeping without
  new information.
