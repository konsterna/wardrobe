# ADR 0013: No UI framework, CSS, or i18n runtime libraries

- Status: Accepted
- Date: 2026-12-14

## Context

The site has three views (weekday outfits, item list, code search) and a
fixed label set in four locales. Every added runtime dependency is
supply-chain surface (ADR 0006) and portfolio noise.

## Decision

Use plain global CSS in `src/app/globals.css`, React components with no
component library, and the typed dictionary modules of ADR 0005 with no
i18n runtime. Interactivity lives in two client leaf components
(weekday tab switcher, code search box); everything else is a Server
Component.

## Consequences

The bundle stays minimal and the code demonstrates the platform instead
of a framework. Richer styling or label growth would justify revisiting
this ADR.

## Alternatives considered

- Tailwind CSS and a component kit: rejected as disproportionate for
  three views.
- CSS Modules: viable, but a single small global stylesheet is simpler
  at this scale.
