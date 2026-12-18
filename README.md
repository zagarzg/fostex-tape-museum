# Fostex Tape Museum

An online museum of Fostex open-reel tape recorders: 15 machines, from the A-2 of 1981 to the G-24S of 1991. Scroll and the tape runs, carrying one machine off the screen as the next one rolls in.

![The B-16 on the timeline, with its year, format and transport keys](docs/screenshots/machine.jpg)

**Visit it: https://zagarzg.github.io/fostex-tape-museum/**

## What you can do

- **Run the tape.** Scroll, use the arrow keys, or press the transport keys: Play gives a tour of every machine, Rewind and Fast Forward wind to either end.
- **See a machine in action.** 14 of the 15 have a video that plays over the page.
- **Read its story.** History, full specifications and links to the sources behind them.
- **Open the manual.** Every machine links to an owner's or service manual on ManualsLib.
- **Hear it.** Tape whirr and solenoid clunks, generated in the browser and tied to the tape speed. The speaker button mutes them.

Facts are marked as confirmed, reported, estimated or disputed, and gaps are shown as unknown rather than guessed.

| The tape between two machines | The story panel |
|---|---|
| ![The A-8 leaving the screen as the tape runs](docs/screenshots/tape.jpg) | ![History and specifications of the B-16](docs/screenshots/story.jpg) |

| Opening screen | On a phone |
|---|---|
| ![The Fostex Tape Museum title beside a large tape reel](docs/screenshots/home.jpg) | <img src="docs/screenshots/phone.jpg" alt="The A-8 on a phone screen" width="260"> |

## The machines

A-2, A-4, A-8, A-8LR, B-16, Model 80, Model 20, E-16, E-8, E-2, E-22, R8, G-16, G-16S and G-24S.

## Built with

Next.js (App Router), TypeScript, Tailwind CSS 4 and Framer Motion, exported as a static site. It respects the reduced-motion setting and works with a keyboard.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm start        # serve out/ locally
```

`npm run build` also runs `scripts/flatten-rsc.mjs`, which writes the flat route-data files Next 16's client router requests, so links navigate without full reloads on plain static hosts.

## Publishing

Every push to `main` builds the site and publishes it to GitHub Pages (`.github/workflows/pages.yml`). Pages serves it from a subfolder, so the build sets `NEXT_PUBLIC_BASE_PATH`; links to files in `public/` must start with `basePath` from `src/basePath.ts`.

## Where things live

| What | File |
|---|---|
| The page | `src/app/page.tsx` |
| Scroll timeline | `src/components/Timeline.tsx` |
| Transport keys, VU meters, sound | `src/components/Transport.tsx`, `src/components/tapeSound.ts` |
| Story and video panels | `src/components/StoryDialog.tsx`, `src/components/VideoDialog.tsx` |
| Machines (one entry each) | `src/data/machines.ts` |
| Sources cited by facts | `src/data/sources.ts` |
| Historical chapters (era labels and tints) | `src/data/eras.ts` |
| Videos and manuals | `src/data/videos.ts`, `src/data/manuals.ts` |
| Photos and credits | `src/data/photos.ts` |
| Data model and confidence levels | `src/data/types.ts` |

Every fact is a `Fact` with a `status` (`confirmed`, `reported`, `estimated`, `disputed`, `unknown`), its `sources`, and an optional `note`. Never add a value without a source; use `unknown` instead.

Display type is Russo One, the closest open font to the Fostex logotype (which is a custom wordmark).

## Photos

One photo per machine, background removed. These are **not openly licensed**: each is credited to the page it came from (Reverb, eBay and dealer listings, reel-reel.com) in `src/data/photos.ts`. The rights stay with their owners, so do not reuse them without permission. The full-size originals (`source-images/`) are not in this repository; you only need them to rebuild the images.

1. Original in `source-images/machines/<slug>.(jpg|png)`, at least ~1000 px wide (Reverb serves the original upload at `https://rvb-img.reverb.com/i/<image-id>`).
2. Background removed with [rembg](https://github.com/danielgatis/rembg) (`birefnet-general`) on the original downscaled to 2400 px, then `pymatting.estimate_foreground_ml` to clear background colour from the edges, the largest object kept and the result cropped tight, into `source-images/cutouts/<slug>.png`.
3. `npm run images` builds `public/images/cutouts/*.webp` (800, 1400 and up to 2000 px) and `src/data/cutout-sizes.json`.
4. Add the credit to `src/data/photos.ts`.

The timeline renders every cut-out at the same height, so machines read at the same size whatever the photo's resolution.

## Disclaimer

This is an independent fan project. It is not affiliated with or endorsed by Fostex or Foster Electric, and the Fostex name belongs to its owner.
