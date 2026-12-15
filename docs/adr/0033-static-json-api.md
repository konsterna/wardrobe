# ADR 0033: A static JSON API generated at build time

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0001, ADR 0002, ADR 0014, ADR 0024

## Context

The owner wants to ask an LLM for wardrobe advice grounded in their
real register: what items they have and what outfits they wear. The
practical way to hand that context to an LLM is a URL the owner can
paste into a prompt, which means the wardrobe data must be readable
as plain JSON over HTTP. The site itself is a static export with no
server, no runtime, and no in-app authentication (ADR 0001), so any
API has to fit that architecture rather than grow a backend.

The consumer is an LLM reading raw JSON, not a program written
against a schema. The payload therefore has to explain itself:
field meanings, vocabularies, and reading guidance must travel with
the data, and outfits must arrive pre-resolved so the model never
has to join outfits against the item list.

## Decision

- The API is a set of static JSON documents generated at build
  time, versioned by path under `/api/v1/`:
  - `wardrobe.json` - the combined, prompt-ready document: the full
    `meta` self-description, every item, and every outfit with
    resolved item summaries.
  - `items.json` - the item register only, sorted by management
    code, with a small `{apiVersion, generatedAt, count}` header.
  - `outfits.json` - the outfits only, in season order (winter,
    spring, summer, autumn), then weekday Monday first, then purpose
    in first-seen order, with the same small header.
  - `meta.json` - the self-description on its own; it is also the
    `meta` member of `wardrobe.json`.
- `meta` is self-describing: an `apiVersion`, the build timestamp,
  a prose description of what the data is and how an advisor should
  use it, item/outfit counts, the vocabularies (the fixed enums from
  the domain model, plus the purposes actually observed in the
  data, sorted), a plain-English description of every item and
  outfit field, and reading notes.
- Payloads mirror the register without inventing values: absent
  optional fields are `null`; status and spare-button unions flatten
  to their kind; price is a single `{amount, currency}` object or
  `null`. Outfits carry both `itemCodes` and the resolved `items`
  summaries (`{code, brand, name, category, color, size}`).
- The documents are built by pure functions in `src/lib/api/` from
  the same generated wardrobe data the app renders (ADR 0014), and
  written by `scripts/generate-api.ts` (`pnpm api:generate`) into
  `public/api/v1/`. `prebuild` runs data generation and then API
  generation, so every build environment (GitHub Actions,
  Cloudflare Pages) emits the API with no environment-specific
  steps. The generated files are gitignored, like the generated
  wardrobe data itself. Output is pretty-printed with a trailing
  newline and is byte-identical for identical input apart from
  `generatedAt`.
- A breaking payload change ships as `/api/v2/` alongside v1; the
  version is a path segment, never a header or query parameter, so
  a pasted URL keeps meaning the same thing.

## Consequences

- The payload is the full register - prices, notes, product URLs.
  Who can read it is a hosting and access-control concern (the
  private instance sits behind Cloudflare Access, ADR 0004), not
  something the API shape can or should redact; the public template
  only ever publishes its fictional sample data.
- There is no runtime cost and no new attack surface: the API is
  four more static files in the export.
- The API is exactly as fresh as the site's data: it regenerates on
  every build, and `generatedAt` says when.
- Consumers that need only part of the register can fetch
  `items.json` or `outfits.json` instead of the combined document.

## Alternatives considered

- Next.js route handlers: rejected. They imply a runtime surface
  (and a server runtime the static export does not have) to serve
  data that is fully known at build time.
- A hosted dynamic API: rejected. A server, its cost, and its
  operational burden buy nothing for read-only data that changes
  only when the register is edited and the site rebuilt.
- GraphQL: rejected. It needs a runtime endpoint, and its query
  language is a poor fit for the actual consumer - an LLM prompt
  wants one URL that returns the whole picture.
- Embedding the JSON in the HTML pages: rejected. The data already
  reaches the browser as part of the app, but not as a stable,
  addressable document an external tool can fetch on its own.
