# Data format

The register lives in a spreadsheet. Two CSV exports feed the build
(ADR 0002). All values are plain strings; parsing into domain types
happens at the boundary and any invalid row fails the build.

## Items CSV (`SPREADSHEET_CSV_URL`)

Header, in order:

```text
code,brand,name,category,color,size,serial,status,priceAmount,priceCurrency,spareButtons,spareButtonCount,notes,productUrl,imagePath
```

- `code`: management code, 2 brand letters + 2 type letters + 4
  digits (ADR 0025). The grammar checks the shape only: any brand
  or type letters are accepted, and brands need no registration.
  A type registry (`src/config/code-types.ts`) maps known type
  letters to the category they imply: the coarse types `OT`
  outerwear, `TP` tops, `BT` bottoms, `FT` footwear, `AC`
  accessories, plus the fine-grained types `SH` / `PO` / `KN` /
  `CD` / `TS` (tops), `PT` (bottoms), and `CP` (accessories).
  If an item's type letters are registered and the registered
  category differs from its `category` value, the build fails;
  unregistered type letters are accepted as-is. Adding a type is
  adding one registry entry.
- `category`: `outerwear | tops | bottoms | footwear | accessories`.
  Always authoritative: it decides the item's category, including
  for unregistered type letters.
- `status`: `owned | ordered | considering | candidate`
- `serial`: distinguishes individual copies of the same product; empty
  when there is only one copy.
- `priceAmount` / `priceCurrency`: both empty, or an integer amount and
  one of `USD | JPY | EUR | GBP | KRW`.
- `spareButtons`: `included` (with integer `spareButtonCount`),
  `not-included`, or `unknown`.
- `notes`, `productUrl`, `imagePath`: optional, empty when absent.
- `imagePath`: the site-root-absolute path `/images/items/<CODE>.jpg`
  of the item's image, stored at `public/images/items/<CODE>.jpg` in
  the serving repository (ADR 0023). Empty when no image is registered.

## Outfits CSV (`SPREADSHEET_OUTFITS_CSV_URL`)

Header (format v2, ADR 0024), in order:

```text
season,weekday,purpose,itemCodes,note
```

- `season`: `winter | spring | summer | autumn`. A closed set,
  because the seasons are fixed by the calendar.
- `weekday`: `monday` through `sunday` (lowercase).
- `purpose`: a free-form, non-empty label defined by the register
  owner (for example `standard`, `live`, `hiking`). It is settable
  on any weekday, is never localized, and surrounding whitespace is
  trimmed. An empty purpose fails the build.
- (`season`, `weekday`, `purpose`) identifies an outfit: two rows
  with the same combination are a duplicate and fail the build.
- `itemCodes`: management codes separated by `;`. Every code must exist
  in the items CSV, or the build fails.
- `note`: optional free text.

The v1 header (`weekday,itemCodes,note`) is rejected: it carries no
season or purpose, so its rows cannot be placed in the v2 model. It
was never populated with real data, so nothing migrates.

## Sample data

When neither environment variable is set, the build uses the fictional
sample data in `src/data/sample.ts` (English, USD). Generated output is
written to `src/data/generated/wardrobe-data.json`, which is gitignored
and never committed.
