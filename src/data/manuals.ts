/**
 * One manual per machine, read page by page on ManualsLib. Each page was opened and
 * its title checked on 2026-12-18. Some manuals cover two models, and where no
 * owner's manual was found the service manual is linked instead.
 */
export interface Manual {
  kind: "owner's manual" | "service manual";
  url: string;
  /** Set when the manual is shared with, or titled after, another model. */
  covers?: string;
}

const lib = (path: string) => `https://www.manualslib.com/manual/${path}.html`;
const owner = (path: string, covers?: string): Manual => ({ kind: "owner's manual", url: lib(path), covers });
const service = (path: string, covers?: string): Manual => ({ kind: "service manual", url: lib(path), covers });

export const manualBySlug: Record<string, Manual> = {
  "a-2": owner("3528496/Fostex-A-2"),
  "a-4": owner("427639/Fostex-A-4"),
  "a-8": service("53316/Fostex-A-8", "A-8 and A-8LR"),
  "a-8lr": service("53316/Fostex-A-8", "A-8 and A-8LR"),
  "b-16": owner("53268/Fostex-B-16"),
  "model-80": owner("1006180/Fostex-80"),
  "model-20": owner("240061/Fostex-M20"),
  "e-16": owner("240095/Fostex-E-16", "E-16 and E-8"),
  "e-8": owner("240095/Fostex-E-16", "E-16 and E-8"),
  r8: owner("3326121/Fostex-R8"),
  "e-2": owner("53317/Fostex-E-2", "E-2 and E-22"),
  "e-22": owner("53317/Fostex-E-2", "E-2 and E-22"),
  "g-16": service("3673492/Fostex-G16"),
  "g-16s": owner("240102/Fostex-G16s", "G-16S and G-24S"),
  "g-24s": owner("240102/Fostex-G16s", "G-16S and G-24S"),
};
