# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router) + TypeScript + Tailwind CSS, built as a static export (`output: 'export'`, `out/` folder) so it runs on any static host. Motion via Framer Motion. Confirmed by the user, 2026-12-16.

## Users

Audio enthusiasts, collectors, restorers, engineers and musicians who own, buy, repair or remember Fostex open-reel recorders. They come to identify a machine, check its format and specs, see where it sits in the line, and find its manuals. Secondary: people curious about the history of home and project-studio recording. (Inferred from the brief.)

## Product Purpose

A digital museum and reference archive of Fostex tape-recording machines. First release covers **open-reel (reel-to-reel) machines only** (user decision, 2026-12-16); cassette multitracks and digital recorders are planned later, and the data model must accept them without restructuring.

Success: a visitor can travel the line chronologically, open any machine and trust what it says, because every fact is sourced and every gap is labelled.

## Positioning

A museum, not a shop: no prices, no buy buttons. The difference from forum threads and spec dumps is provenance: each machine separates confirmed, estimated, disputed and unknown facts, and lists its sources.

## Operating Context

Visitors cross-reference service manuals, owner's manuals, brochures, auction listings and forum knowledge. They compare formats (tape width, tracks, speed, noise reduction) to decide which machine fits a restoration or a purchase.

## Capabilities and Constraints

- Chronological timeline (mouse, touch, keyboard), product-family explorer with filters, side-by-side spec comparison, global search, favourites (stored locally in the browser), previous/next machine navigation, expandable spec tables, links to manuals.
- **No fabrication.** Never invent models, specs, dates or images. Unverified facts are labelled unknown, estimated or disputed.
- Structured data in versioned TypeScript/JSON files so machines and documents can be added over time.
- Responsive: desktop, tablet and mobile. Motion respects `prefers-reduced-motion`.

## Brand Commitments

Fostex is a real brand owned by Foster Electric. This is an independent fan archive: it does not use the Fostex logo or imitate the company's site, and it says so plainly in the footer.

## Evidence on Hand

- No client photographs. Images come from sale listings and other websites and are not openly licensed; each is credited in `src/data/photos.ts`.
- No original brochures or manuals held locally; the site links to external archives where documents exist.

## Product Principles

1. Provenance before polish: every fact carries its confidence and source.
2. The machine is the exhibit: the interface steps back.
3. Travel, don't browse: chronology is the main way in.
4. Built to grow: adding a machine means adding one data entry.

## Accessibility & Inclusion

WCAG 2.2 AA target: keyboard-operable timeline, visible focus, sufficient contrast on dark grounds, reduced-motion support.
