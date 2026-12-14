# ADR 0019: Pin the Node.js runtime to the latest 24.x LTS

- Status: Accepted
- Date: 2026-12-14
- References: ADR 0006, ADR 0011, ADR 0015

## Context

The scaffold pinned Node.js 22.14.0 in `.node-version`. Node 24 is the
active LTS line (codename Krypton) and the current 24.x release is
24.24.0. Running CI and local development on an end-of-line-adjacent
runtime accumulates security and tooling debt, and the pinned 22.x no
longer matches the maintainer's environments.

## Decision

- `.node-version` pins **24.24.0**, the latest 24.x release at the time
  of this ADR. CI provisions exactly this version via
  `node-version-file` (ADR 0015), so the pin is the single source of
  truth for the runtime.
- `package.json` `engines.node` is `>=24.24.0 <25`: the 24.x line is
  required, older and newer majors are out of contract.
- Patch/minor updates within 24.x are routine maintenance: update
  `.node-version` and the `engines` floor together, run `pnpm verify`
  on the new runtime, and note the bump in the commit message. Moving
  to a new major line requires a new ADR.

## Consequences

Local development, CI, and the deploy build all run on the same
current LTS runtime. The Next.js 15.5 / TypeScript 5.9 toolchain
(ADR 0011) was re-verified end to end on Node 24.24.0 with no changes
required.

## Alternatives considered

- Staying on 22.x: rejected; it is no longer the active LTS and the
  maintainer flagged it as too old.
- Floating on `24` without an exact patch pin: rejected; the exact pin
  in `.node-version` is what makes CI runs reproducible, consistent
  with the exact-version policy for packages (ADR 0006).
- Jumping to a non-LTS current release: rejected; non-LTS lines are
  short-lived and inappropriate for a maintained template.
