/**
 * Data model for the archive.
 *
 * Every fact carries a confidence status and the sources it rests on, so the
 * site can show what is documented, what is estimated and what is unknown.
 * Adding a machine means adding one entry to `machines.ts`.
 */

export type Status =
  /** Stated by a primary document or by two or more independent sources that agree. */
  | "confirmed"
  /** Stated by one secondary source (a review, a museum or collector archive, a forum quoting a manual). */
  | "reported"
  /** Inferred, e.g. "by 1986" from the date of the earliest dated review. */
  | "estimated"
  /** Sources disagree; the note explains how. */
  | "disputed"
  /** No reliable source found yet. */
  | "unknown";

export type SourceId = string;

export interface Fact<T = string> {
  value?: T;
  status: Status;
  sources?: SourceId[];
  note?: string;
}

export type SourceKind = "magazine" | "museum" | "reference" | "collector" | "community" | "image";

export interface Source {
  id: SourceId;
  kind: SourceKind;
  title: string;
  publisher: string;
  /** Issue date for magazines, last-checked date for web pages. */
  date?: string;
  author?: string;
  url: string;
  /**
   * "read": the page itself was read for this archive.
   * "search-extract": the page blocked direct reading; facts come from a search engine's extract of it.
   */
  access: "read" | "search-extract";
}

export type Family = "A-series" | "Model series" | "B-series" | "E-series" | "R-series" | "G-series";

export type Category = "multitrack" | "mastering";

export type TapeWidth = '1/4"' | '1/2"' | '1"';

export type GalleryView =
  | "front"
  | "rear"
  | "internal"
  | "controls"
  | "transport"
  | "in-use"
  | "advertisement"
  | "brochure"
  | "manual";

export interface ImageRef {
  id: string;
  /** Base path without width suffix, e.g. /images/machines/b-16-front */
  base: string;
  widths: number[];
  width: number;
  height: number;
  alt: string;
  view: GalleryView;
  /** True when the image is a crop of another photograph in the archive. */
  detailOf?: string;
  credit: string;
  licence: string;
  licenceUrl: string;
  sourceUrl: string;
}

export interface DocumentLink {
  title: string;
  kind: "service manual" | "owner's manual" | "brochure" | "catalogue" | "review" | "document";
  url: string;
  host: string;
  note?: string;
}

export interface Paragraph {
  text: string;
  sources: SourceId[];
}

export interface Specs {
  recordingFormat?: Fact;
  tracks?: Fact<number>;
  tapeWidth?: Fact<TapeWidth>;
  tapeSpeed?: Fact;
  varispeed?: Fact;
  reelSize?: Fact;
  tapeType?: Fact;
  heads?: Fact;
  noiseReduction?: Fact;
  frequencyResponse?: Fact;
  signalToNoise?: Fact;
  crosstalk?: Fact;
  wowFlutter?: Fact;
  distortion?: Fact;
  inputsOutputs?: Fact;
  connectivity?: Fact;
  locator?: Fact;
  dimensions?: Fact;
  weight?: Fact;
  power?: Fact;
}

export interface Machine {
  slug: string;
  /** Model designation as Fostex printed it, e.g. "A-8". */
  model: string;
  family: Family;
  category: Category;
  /** Year used to place the machine on the timeline; absent when undated. */
  timelineYear?: number;
  introduced: Fact;
  production?: Fact;
  positioning: Fact;
  country: Fact;
  /** One line, shown in cards and search results. */
  summary: string;
  specs: Specs;
  history: {
    context?: Paragraph;
    significance?: Paragraph;
    innovations?: { text: string; sources: SourceId[] }[];
    lineage?: Paragraph;
  };
  predecessors?: string[];
  successors?: string[];
  related?: string[];
  images: string[];
  documents: DocumentLink[];
  sources: SourceId[];
}

export interface Era {
  slug: string;
  number: string;
  title: string;
  span: string;
  /** Timeline years this chapter colours (its primary span; chapters overlap in the text). */
  years: [number, number];
  intro: string;
  background: Paragraph[];
  developments: { title: string; text: string; sources: SourceId[] }[];
  machines: string[];
  tone: "prologue" | "quarter" | "half" | "sync" | "dolby";
}
