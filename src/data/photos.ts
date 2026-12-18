import { basePath } from "@/basePath";
import sizes from "./cutout-sizes.json";

/**
 * One cut-out photograph per machine. Originals are in source-images/machines,
 * background-removed versions in source-images/cutouts (see README).
 * These photographs are not openly licensed: each belongs to the page it came from.
 */
export interface Photo {
  src: string;
  srcSet: string;
  width: number;
  height: number;
  credit: string;
  sourceUrl: string;
}

const reelreel = (slug: string) => ({ credit: "reel-reel.com", sourceUrl: `https://reel-reel.com/tape-recorder/fostex-${slug}/` });
const reverb = (item: string) => ({ credit: "Reverb listing", sourceUrl: `https://reverb.com/item/${item}` });

const origin: Record<string, { credit: string; sourceUrl: string }> = {
  "a-2": { credit: "Spencertified", sourceUrl: "https://spencertified.com/" },
  "a-4": reverb("85490733"),
  "a-8": reverb("102328547"),
  "a-8lr": { credit: "Fostex advertisement, via Preservation Sound", sourceUrl: "https://www.preservationsound.com/the-fostex-a-8-multitrack-tape-machine/" },
  "b-16": reverb("65551333"),
  "model-80": reverb("75803673"),
  "model-20": { credit: "eBay listing", sourceUrl: "https://i.ebayimg.com/images/g/uL4AAOSwnxdeaB-P/s-l1600.jpg" },
  "e-16": reverb("97882785"),
  r8: { credit: "Classic Hi-Fi", sourceUrl: "https://www.classichifi.com.au/" },
  "e-8": reverb("104754776"),
  "e-2": reverb("98056970"),
  "e-22": reverb("5259396"),
  "g-16": reelreel("g16"),
  "g-16s": { credit: "Canuck Audio Mart listing", sourceUrl: "https://img.canuckaudiomart.com/uploads/large/6042821-d9472760-fostex-g16s.jpg" },
  "g-24s": { credit: "eBay listing", sourceUrl: "https://i.ebayimg.com/images/g/o6UAAOSwgopl67~W/s-l1600.png" },
};

export const photoBySlug = new Map<string, Photo>(
  Object.entries(sizes).map(([slug, s]) => {
    const files = s.widths.map((w) => `${basePath}/images/cutouts/${slug}-${w}.webp`);
    return [
      slug,
      {
        src: files[files.length - 1],
        srcSet: s.widths.map((w, i) => `${files[i]} ${w}w`).join(", "),
        width: s.width,
        height: s.height,
        ...origin[slug],
      },
    ];
  }),
);
