# Data format

The register lives in a spreadsheet. Two CSV exports feed the build
(ADR 0002). All values are plain strings; parsing into domain types
happens at the boundary and any invalid row fails the build.

## Items CSV (`SPREADSHEET_CSV_URL`)

Header, in order:

```text
code,brand,name,category,color,size,serial,status,priceAmount,priceCurrency,spareButtons,spareButtonCount,notes,productUrl,imagePath
```

- `code`: management code, 2 brand letters + 2 category letters + 4
  digits (ADR 0008). Category letters: `OT` outerwear, `TP` tops,
  `BT` bottoms, `FT` footwear, `AC` accessories.
- `category`: `outerwear | tops | bottoms | footwear | accessories`
- `status`: `owned | ordered | considering | candidate`
- `serial`: distinguishes individual copies of the same product; empty
  when there is only one copy.
- `priceAmount` / `priceCurrency`: both empty, or an integer amount and
  one of `USD | JPY | EUR | GBP | KRW`.
- `spareButtons`: `included` (with integer `spareButtonCount`),
  `not-included`, or `unknown`.
- `notes`, `productUrl`, `imagePath`: optional, empty when absent.

## Outfits CSV (`SPREADSHEET_OUTFITS_CSV_URL`)

Header:

```text
weekday,itemCodes,note
```

- `weekday`: `monday` through `sunday` (lowercase).
- `itemCodes`: management codes separated by `;`. Every code must exist
  in the items CSV, or the build fails.
- `note`: optional free text.

## Sample data

When neither environment variable is set, the build uses the fictional
sample data in `src/data/sample.ts` (English, USD). Generated output is
written to `src/data/generated/wardrobe-data.json`, which is gitignored
and never committed.
