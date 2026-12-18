import type { Era } from "./types";

/**
 * Historical chapters. Spans are research-based groupings that overlap where
 * the history does; they are not product-release periods.
 */
export const eras: Era[] = [
  {
    slug: "before-tape",
    number: "00",
    title: "A speaker company",
    span: "1948 – 1980",
    years: [1948, 1980],
    tone: "prologue",
    intro: "Before its first tape machine, Fostex was a loudspeaker brand: the name its parent, Foster Electric, put on the components it made.",
    background: [
      {
        text: "Foster Electric was founded in Japan as a maker of loudspeakers and transducers for other brands. Wikipedia gives 1948 and the Museum of Magnetic Sound Recording 1949.",
        sources: ["wikipedia-fostex", "mmsr-company"],
      },
      {
        text: "The Fostex brand followed in 1973 (June according to Wikipedia, July according to the museum), and Fostex began developing professional loudspeakers in 1978.",
        sources: ["wikipedia-fostex", "mmsr-company"],
      },
    ],
    developments: [
      { title: "Foster Electric founded", text: "An OEM maker of loudspeakers and transducers. The founding year is given as 1948 or 1949.", sources: ["wikipedia-fostex", "mmsr-company"] },
      { title: "Fostex brand, 1973", text: "Created to sell components made by Foster Electric under their own name.", sources: ["wikipedia-fostex", "mmsr-company"] },
      { title: "Professional speakers, 1978", text: "Fostex starts developing professional loudspeakers.", sources: ["wikipedia-fostex"] },
    ],
    machines: [],
  },
  {
    slug: "quarter-inch-multitrack",
    number: "01",
    title: "Eight tracks on quarter-inch",
    span: "1981 – 1985",
    years: [1981, 1982],
    tone: "quarter",
    intro: "In 1981 Fostex launched three open-reel machines at once and made eight-track recording affordable at home.",
    background: [
      {
        text: "In 1981 a new team of engineers took Fostex into professional recording with the A-2, A-4 and A-8. From then on Fostex and TASCAM led the market for affordable multitrack equipment.",
        sources: ["mmsr-company", "wikipedia-fostex"],
      },
      {
        text: "The A-8 fitted eight tracks onto quarter-inch tape on 7-inch reels at 15 ips. Narrow tracks are noisier, so Fostex built in Dolby C noise reduction. Electronics & Music Maker put the A-8 at half the price of its nearest half-inch competitor.",
        sources: ["emm-a8-1982", "mmsr-company"],
      },
    ],
    developments: [
      { title: "Narrow-track multitrack", text: "Eight tracks on quarter-inch tape halved the tape width eight-track recording had needed.", sources: ["mmsr-company", "wikipedia-fostex"] },
      { title: "Dolby C built in", text: "Noise reduction was built into the machine itself.", sources: ["emm-a8-1982"] },
      { title: "Punch in by footswitch", text: "A musician working alone could drop in and out of record with one foot.", sources: ["emm-a8-1982"] },
    ],
    machines: ["a-2", "a-4", "a-8", "a-8lr"],
  },
  {
    slug: "half-inch-sixteen",
    number: "02",
    title: "Sixteen tracks on half-inch",
    span: "1983 – 1990",
    years: [1983, 1984],
    tone: "half",
    intro: "The B-16 applied the A-8’s approach to sixteen tracks: half the usual tape width, with Dolby C to keep noise down.",
    background: [
      {
        text: "The B-16 of 1983 was the first machine with sixteen tracks on half-inch tape. Home & Studio Recording saw it bridging the gap between affordable eight-tracks and studio sixteen-tracks.",
        sources: ["mmsr-company", "wikipedia-fostex", "hsr-b16-1984"],
      },
      {
        text: "The E-16 replaced it in 1986, and in 1986 Music Technology called it the only half-inch sixteen-track available at any price. The E-8 used the same track width on quarter-inch tape.",
        sources: ["wikipedia-fostex", "mt-e16-1986", "sos-e8-1989"],
      },
    ],
    developments: [
      { title: "Half-inch sixteen-track", text: "Sixteen tracks on tape a quarter of the usual two-inch width.", sources: ["mmsr-company"] },
      { title: "Faster transports", text: "The E-16 started almost instantly, against more than a second on the B-16.", sources: ["mt-e16-1986"] },
      { title: "Shared track width", text: "The E-8 put eight tracks on quarter-inch at the same width as the E-16’s sixteen on half-inch.", sources: ["sos-e8-1989"] },
    ],
    machines: ["b-16", "e-16", "e-8"],
  },
  {
    slug: "sync-studio",
    number: "03",
    title: "Timecode and the synchronised studio",
    span: "1985 – 1989",
    years: [1985, 1989],
    tone: "sync",
    intro: "Drum machines and sequencers changed what a tape machine had to do: lock to timecode, find a locate point, repeat a section.",
    background: [
      {
        text: "Sound On Sound described the Model 80, the Model 20 and the 450 mixer as a range preparing the ground for SMPTE/MIDI control, through Fostex’s 4035 controller and 4050 autolocator/synchroniser.",
        sources: ["sos-m80-1986"],
      },
      {
        text: "Mastering machines gained a centre timecode track: the Model 20 on 7-inch reels, then the E-2 and half-inch E-22. In 1989 the R8’s front panel came off and worked as a remote autolocator.",
        sources: ["hsr-m20-1986", "homerecording-e22", "sos-r8-1989"],
      },
    ],
    developments: [
      { title: "Autolocators on the deck", text: "Memories, return-to-zero and repeat moved from accessories onto the machine itself.", sources: ["sos-m80-1986", "sos-r8-1989"] },
      { title: "Centre-track timecode", text: "A third track between the stereo pair carried timecode without giving up an audio track.", sources: ["hsr-m20-1986"] },
      { title: "The detachable remote", text: "Introduced on the R8 and carried forward to the G-series.", sources: ["sos-g16-1990"] },
    ],
    machines: ["model-80", "model-20", "r8", "e-2", "e-22"],
  },
  {
    slug: "dolby-s",
    number: "04",
    title: "Dolby S and the last analogue multitracks",
    span: "1990 – 1991",
    years: [1990, 1991],
    tone: "dolby",
    intro: "At the end of the line, Fostex put Dolby S into a reel-to-reel first and then took it to 24 tracks on one-inch tape.",
    background: [
      {
        text: "The G-16 replaced the E-16 with a built-in ten-memory autolocator and an optional chase-lock card. The G-16S was the first reel-to-reel with Dolby S, a simplified form of Dolby’s professional SR system.",
        sources: ["sos-g16-1990", "mmsr-company", "wikipedia-fostex"],
      },
      {
        text: "The G-24S of 1991 fitted 24 tracks onto one-inch tape with built-in SMPTE/MIDI sync. It was Fostex’s last analogue multitrack. The company’s later recorders, from the DMT-8 of 1995 on, were drive-based and sit outside this first edition.",
        sources: ["reelreel-brand", "sos-g24s-1991", "wikipedia-fostex"],
      },
    ],
    developments: [
      { title: "Dolby S on open reel", text: "The G-16S was the first reel-to-reel to use it.", sources: ["mmsr-company", "wikipedia-fostex"] },
      { title: "Sync built in", text: "Chase lock, timecode generator and MIDI moved from separate boxes to a card or the machine itself.", sources: ["sos-g16-1990", "sos-g24s-1991"] },
      { title: "One-inch 24-track", text: "Tascam reached the format first; the G-24S matched it on sound and competed on control.", sources: ["sos-g24s-1991"] },
    ],
    machines: ["g-16", "g-16s", "g-24s"],
  },
];

export function eraForYear(year: number) {
  return eras.find((e) => year >= e.years[0] && year <= e.years[1]) ?? eras[eras.length - 1];
}
