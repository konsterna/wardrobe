# Static JSON API

The site publishes a read-only JSON API of the wardrobe register -
what items the owner has and what outfits they wear - so the data
can be handed to other tools. The primary consumer is an LLM: the
owner pastes a URL into a prompt and gets advice grounded in the
real wardrobe. The design decision is recorded in
[ADR 0033](adr/0033-static-json-api.md).

There is no server and no runtime endpoint. The API is four static
JSON files, regenerated on every build from the same generated
wardrobe data the pages render, and served like any other static
file. Responses need no authentication beyond whatever protects
the site itself (on the private instance, Cloudflare Access).

## Endpoints

All endpoints are under `/api/v1/` (versioning is by path; a
breaking change ships as `/api/v2/`).

| Path | Contents |
| --- | --- |
| `/api/v1/wardrobe.json` | The combined, prompt-ready document: full `meta`, all `items`, all `outfits` with resolved item summaries. Start here. |
| `/api/v1/items.json` | The item register only: `{meta: {apiVersion, generatedAt, count}, items}`. Items are sorted by management code. |
| `/api/v1/outfits.json` | The outfits only: `{meta: {apiVersion, generatedAt, count}, outfits}`. Outfits are ordered by season (winter, spring, summer, autumn), then weekday (Monday first), then purpose in first-seen order. |
| `/api/v1/meta.json` | The self-description document on its own; identical to the `meta` member of `wardrobe.json`. |

Every document is pretty-printed JSON with a trailing newline, and
is byte-identical across builds for identical input apart from the
`generatedAt` timestamp.

## The meta document

`meta` exists so the payload explains itself to a reader - human or
LLM - with no external documentation:

| Field | Meaning |
| --- | --- |
| `apiVersion` | API version string (`"1"`), matching the `/api/v1/` path. |
| `generatedAt` | ISO 8601 timestamp of the build that produced the document. |
| `description` | One paragraph: what this data is and how an advisor should use it. |
| `counts` | `{items, outfits}` - how many of each the register holds. |
| `vocabularies` | The value sets: `categories`, `statuses`, `seasons`, and `weekdays` are the fixed enums of the data model; `purposes` are the values actually observed in the outfits, sorted. |
| `fields` | `{item, outfit}` - a short plain-English description of every field of each shape (mirrors the tables below). |
| `notes` | Reading guidance: prices carry their currency, `itemCodes` reference items by code, outfit ordering, what `null` means, and which statuses are wearable today. |

## Item fields

| Field | Type | Meaning |
| --- | --- | --- |
| `code` | string | Unique 8-character management code identifying the item; outfits reference items by this code. |
| `brand` | string | Brand or maker name. |
| `name` | string | Item name as registered by the owner. |
| `category` | string | One of `outerwear`, `tops`, `bottoms`, `footwear`, `accessories`. |
| `color` | string | Color as registered by the owner (free text). |
| `size` | string | Size as registered by the owner (free text). |
| `serial` | string \| null | Distinguishes multiple copies of the same product (for example `"1"` and `"2"`); null when the item is not tracked as an individual copy. |
| `status` | string | `owned` (in the wardrobe), `ordered` (bought, not yet delivered), `considering`, or `candidate` (the last two are not owned). |
| `price` | object \| null | Purchase price as `{amount, currency}`; null when no price is registered. |
| `spareButtons` | string | Whether spare buttons came with the item: `included`, `not-included`, or `unknown`. |
| `spareButtonCount` | number \| null | Number of spare buttons when `spareButtons` is `included`; otherwise null. |
| `notes` | string \| null | Owner's free-text note about the item; null when empty. |
| `productUrl` | string \| null | Product page URL; null when not registered. |
| `imagePath` | string \| null | Site-relative path of the item's photo; null when no photo is registered. |

## Outfit fields

| Field | Type | Meaning |
| --- | --- | --- |
| `season` | string | Season the outfit is for: `winter`, `spring`, `summer`, or `autumn`. |
| `weekday` | string | Weekday the outfit is worn: `monday` through `sunday`. |
| `purpose` | string | Free-form purpose label set by the owner (for example `standard`, `live`, `hiking`). |
| `note` | string \| null | Owner's free-text note about the outfit; null when empty. |
| `itemCodes` | string[] | Management codes of the items in the outfit, in wearing order. |
| `items` | object[] | Resolved summaries of the `itemCodes` entries - `{code, brand, name, category, color, size}` - so the outfit can be read without looking the codes up in the item list. |

## Generation flow

1. `pnpm data:generate` produces the generated wardrobe data from
   the spreadsheet exports (or the committed sample data), exactly
   as before.
2. `pnpm api:generate` (`scripts/generate-api.ts`) loads that data
   through the app's own loader, builds the four documents with the
   pure builders in `src/lib/api/`, and writes them to
   `public/api/v1/`.
3. `prebuild` runs both steps in order, so GitHub Actions and
   Cloudflare Pages builds emit the API identically; `next build`
   then copies `public/` into the static export at `out/api/v1/`.

The generated files are gitignored and never committed.

## Using it with an LLM

Paste the `wardrobe.json` URL into a prompt. The document is
self-describing, so no further context is required:

```text
Read my wardrobe register at https://<your-instance>/api/v1/wardrobe.json
The meta section explains the data model. Based only on the items
with status "owned", suggest three new winter weekday outfits I am
not already wearing, using my registered outfits as a style guide.
If a suggestion needs something I do not own, say what category and
color to look for instead of naming specific products.
```

Swap in `items.json` or `outfits.json` when the question is only
about the register or only about the rotation.
