# ADR 0030: Adopt MUI with a Material Design 3 visual language

- Status: Accepted
- Date: 2026-12-15
- References: ADR 0001, ADR 0005, ADR 0006
- Supersedes: ADR 0013

## Context

ADR 0013 kept the UI on hand-rolled global CSS with no component
library, which was proportionate for three simple views. The design
requirements have since outgrown that: a Material Design 3
(Material You) card design with tonal surfaces and consistent
vertical alignment, mobile-first responsive layouts with bottom
navigation, light and dark schemes, and labels in four locales
(including CJK) that must not be squeezed into fixed-width
containers. Sustaining a coherent design system of that scope in
hand-written CSS means re-implementing a component library badly.

## Decision

- Adopt MUI (`@mui/material`, `@mui/icons-material`) with Emotion,
  integrated into the App Router through
  `@mui/material-nextjs` (`AppRouterCacheProvider`), so the static
  export (ADR 0001) ships the critical styles with the HTML.
- The visual language is Material Design 3 mapped onto MUI roles in
  `src/theme.ts`: primary/secondary palettes from the M3 baseline,
  tonal surface containers (`background.default` / `paper`),
  outline-variant dividers instead of heavy shadows, a 16px base
  radius (20px on cards), and an 8pt spacing rhythm.
- Color schemes are MUI `colorSchemes` with the system preference as
  the default mode; an init script sets the scheme before first
  paint. No mode toggle is offered.
- Typography uses the system font stack with CJK fallbacks
  (Hiragino, Noto Sans CJK, Yu Gothic, Microsoft YaHei, Malgun
  Gothic). No webfonts are bundled: they would add weight and a
  supply-chain surface for glyphs the platform already ships.
- Layout is mobile-first: card grids run two columns on phones and
  widen on larger screens; small screens get a bottom navigation
  bar, larger screens a top app bar with inline navigation.
- Styling lives in the theme and `sx` props. The hand-rolled global
  stylesheet is deleted; `CssBaseline` provides the reset.

## Consequences

The bundle grows substantially (MUI plus Emotion), which is the
accepted price of a maintained design system; the static export
still builds unchanged, and pages remain server components with
client islands for interactivity. Component behavior (focus,
scrollable tabs, menus) now comes from a well-maintained library
instead of local re-implementations. The supply-chain posture is
unchanged: exact versions, the Takumi Guard registry, and the
7-day minimum release age (ADR 0006) apply to the new packages as
to all others. ADR 0013's i18n half is unaffected - dictionaries
stay typed local modules (ADR 0005) with no i18n runtime.

## Alternatives considered

- Tailwind CSS with shadcn/ui: rejected; the requested design
  language is Material, and shadcn's Radix-based components do not
  express M3 tonal roles without a parallel theme layer.
- Material Web Components (Google's `@material/web`): rejected;
  web components fit React and Next.js App Router poorly (server
  rendering, event typing, and styling boundaries all fight back).
- Keep and extend the hand-rolled CSS: rejected by the owner's
  design request; the M3 surface system, responsive navigation,
  and scheme handling are exactly the parts that do not scale by
  hand.
