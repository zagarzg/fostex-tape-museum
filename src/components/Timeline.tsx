"use client";

import {
  AnimatePresence,
  motion,
  transform,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { chronological } from "@/data/machines";
import { eras } from "@/data/eras";
import { manualBySlug } from "@/data/manuals";
import { photoBySlug, type Photo } from "@/data/photos";
import { videoBySlug } from "@/data/videos";
import type { Machine } from "@/data/types";
import { Reel } from "./Reel";
import { StoryDialog } from "./StoryDialog";
import { MeterBridge, TransportKeys, useTapeSound, useTransport } from "./Transport";
import { VideoDialog, type PlayingVideo } from "./VideoDialog";
import { StatusMark, factText, statusLabel } from "./Status";

const EASE = [0.22, 1, 0.36, 1] as const;
const N = chronological.length;

/** Era light: one soft glow that moves and changes temperature with the period. */
const toneLight: Record<string, { x: string; color: string }> = {
  prologue: { x: "50%", color: "rgba(184, 176, 162, 0.07)" },
  quarter: { x: "62%", color: "rgba(227, 145, 47, 0.13)" },
  half: { x: "66%", color: "rgba(200, 85, 46, 0.13)" },
  sync: { x: "60%", color: "rgba(155, 189, 106, 0.10)" },
  dolby: { x: "64%", color: "rgba(214, 196, 160, 0.11)" },
  undated: { x: "60%", color: "rgba(184, 176, 162, 0.08)" },
};

const eraOf = (m: Machine) => (m.timelineYear ? eras.find((e) => m.timelineYear! >= e.years[0] && m.timelineYear! <= e.years[1]) : undefined);

/** A counter wheel per digit, like the four-digit tape counter on the A-8. */
function Counter({ value }: { value?: number }) {
  const reduce = useReducedMotion();
  const digits = value === undefined ? null : String(value).split("").map(Number);
  return (
    <span className="data inline-flex leading-none" aria-hidden="true">
      {(digits ?? [null, null, null, null]).map((d, i) => (
        <span key={i} className="relative inline-block h-[1em] w-[0.62em] overflow-hidden">
          {d === null ? (
            <span className="absolute inset-0 flex items-center justify-center text-ink-3">–</span>
          ) : (
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              initial={false}
              animate={{ y: `${-d}em` }}
              transition={reduce ? { duration: 0 } : { duration: 0.9, ease: EASE, delay: (3 - i) * 0.05 }}
            >
              {Array.from({ length: 10 }, (_, n) => (
                <span key={n} className="block h-[1em]">
                  {n}
                </span>
              ))}
            </motion.span>
          )}
        </span>
      ))}
    </span>
  );
}

function specLine(m: Machine) {
  const tracks = m.specs.tracks?.value;
  const width = m.specs.tapeWidth?.value;
  if (tracks && width) return `${tracks} tracks on ${width} tape`;
  if (tracks) return `${tracks} tracks`;
  if (width) return `${width} tape`;
  return undefined;
}

/**
 * How far the tape has run, in machines. It rests for a moment on every whole
 * number, so a machine stands still while it is being read.
 */
const REST = 0.1;
function tapeTravel(v: number) {
  const i = Math.floor(v);
  const t = Math.max(0, Math.min(1, (v - i - REST) / (1 - 2 * REST)));
  return i + t * t * (3 - 2 * t);
}

/**
 * The tape the machines stand on, with a reel at each edge of the screen.
 * The tape runs left: it leaves the supply reel on the right and winds onto the
 * take-up reel on the left, so one pack shrinks while the other grows.
 */
function TapePath({ travel }: { travel: MotionValue<number> }) {
  // The tape's pattern repeats once per machine, so it only ever has to move one screen width.
  const x = useTransform(travel, (t) => `${-(t - Math.floor(t)) * 100}vw`);
  // 240 degrees a machine: the three windows land in the same place at every stop.
  const rotate = useTransform(travel, (t) => t * 240);
  const supply = useTransform(travel, [0, N - 1], [44, 22]);
  const takeUp = useTransform(travel, [0, N - 1], [22, 44]);
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <motion.div style={{ rotate }} className="tape-reel left-0 -ml-[calc(var(--reel)/2)] opacity-[0.1]">
        <Reel packRadius={takeUp} className="h-full w-full" />
      </motion.div>
      <motion.div style={{ rotate }} className="tape-reel right-0 -mr-[calc(var(--reel)/2)] opacity-[0.34]">
        <Reel packRadius={supply} className="h-full w-full" />
      </motion.div>
      <div className="tape">
        <motion.div style={{ x }} className="tape-run" />
      </div>
    </div>
  );
}

/** The machine photograph. It stands on the tape and travels with it: in from the right, out to the left. */
function MachineShot({ machine, i, p, travel, reduce, active }: { machine: Machine; i: number; p: MotionValue<number>; travel: MotionValue<number>; reduce: boolean; active: boolean }) {
  const photo = photoBySlug.get(machine.slug);
  const x = useTransform(travel, (t) => (reduce ? "0vw" : `${Math.max(-1, Math.min(1, i - t)) * 100}vw`));
  const fade = useTransform(p, [i - 0.5, i - 0.2, i + 0.2, i + 0.5], [0, 1, 1, 0]);
  const visibility = useTransform(travel, (t) => (Math.abs(i - t) < 1 ? "visible" : "hidden"));
  const ghostX = useTransform(p, [i - 1, i + 1], reduce ? ["0vw", "0vw"] : ["40vw", "-40vw"]);
  const ghostOpacity = useTransform(p, [i - 0.8, i, i + 0.8], [0, 1, 0]);
  const year = machine.timelineYear ? String(machine.timelineYear) : "n.d.";

  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden={!active}>
      {/* Ghost year behind the machine, sliding at a slower pace */}
      <motion.span
        style={{ x: ghostX, opacity: ghostOpacity }}
        className="display absolute right-[-2vw] top-[16svh] select-none text-[clamp(9rem,30vw,28rem)] leading-none text-ink/[0.035] max-lg:top-[10svh]"
        aria-hidden="true"
      >
        {year}
      </motion.span>
      <motion.div
        style={reduce ? { opacity: fade } : { x, visibility }}
        className="absolute inset-x-[4vw] top-[17svh] flex h-[36svh] items-end justify-center will-change-transform lg:left-[40%] lg:right-[3vw] lg:top-[15svh] lg:h-[64svh] short-phone:h-[29svh]"
      >
        {photo && (
          <div className="relative flex h-full w-full items-end justify-center">
            <img
              src={photo.src}
              srcSet={photo.srcSet}
              sizes="(min-width: 1024px) 60vh, 90vw"
              width={photo.width}
              height={photo.height}
              alt={`Fostex ${machine.model}`}
              loading={Math.abs(i) < 2 ? "eager" : "lazy"}
              decoding="async"
              draggable={false}
              className="relative z-10 h-full w-auto max-w-full object-contain object-bottom [filter:drop-shadow(0_30px_40px_rgba(0,0,0,0.6))_drop-shadow(0_6px_10px_rgba(0,0,0,0.45))]"
            />
            {/* contact shadow on the floor */}
            <span className="absolute -bottom-3 left-1/2 h-8 w-[70%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-2xl" />
            {/* On wide screens the credit is a caption that travels with its photograph. */}
            <PhotoCredit photo={photo} active={active} className={`absolute top-full z-10 mt-5 max-lg:hidden ${active ? "pointer-events-auto" : ""}`} />
          </div>
        )}
      </motion.div>
    </div>
  );
}

function PhotoCredit({ photo, active, className }: { photo: Photo; active: boolean; className: string }) {
  return (
    <p className={`text-xs text-ink-3 ${className}`}>
      Photo:{" "}
      <a className="link !text-ink-3 hover:!text-amber-2" href={photo.sourceUrl} target="_blank" rel="noreferrer" tabIndex={active ? 0 : -1}>
        {photo.credit}
      </a>
    </p>
  );
}

/** The actions share one row: they fill it on a phone and keep their natural width above that. */
const ACTION = "btn max-md:!min-h-[44px] max-md:flex-auto max-md:justify-center max-md:whitespace-nowrap max-md:!gap-2 max-md:!px-2 max-md:!text-[0.8rem] max-[369px]:[&>svg]:hidden max-[369px]:!text-[0.74rem] max-[369px]:!tracking-[0.02em] lg:max-xl:!gap-2 lg:max-xl:!px-3.5 lg:max-xl:!text-[0.78rem] xl:!px-5 xl:!text-[0.875rem] short-desk:!min-h-[40px] ";

/** Name, date and facts of a machine, crossfading as the photograph changes. */
function MachineText({ machine, i, p, wind, reduce, active, onPlay, onStory }: { machine: Machine; i: number; p: MotionValue<number>; wind: MotionValue<number>; reduce: boolean; active: boolean; onPlay: (v: PlayingVideo) => void; onStory: (m: Machine) => void }) {
  // Gone before a passing machine reaches the column.
  const at = [i - 0.3, i - 0.1, i + 0.1, i + 0.3];
  // Nobody can read it at winding speed, so it stays out of the way.
  const opacity = useTransform<number, number>([p, wind], ([v, w]) => transform(v, at, [0, 1, 1, 0]) * (1 - w));
  const y = useTransform(p, at, reduce ? [0, 0, 0, 0] : [36, 0, 0, -36]);
  const era = eraOf(machine);
  const spec = specLine(machine);
  const photo = photoBySlug.get(machine.slug);
  const video = videoBySlug.get(machine.slug);
  const manual = manualBySlug[machine.slug];

  return (
    <motion.article
      style={{ opacity, y, gridArea: "1 / 1" }}
      className={`self-end ${active ? "" : "pointer-events-none"}`}
      aria-hidden={!active}
    >
      <p className="legend max-md:text-[0.62rem] max-md:leading-normal max-md:tracking-[0.02em]">
        {String(i + 1).padStart(2, "0")} / {String(N).padStart(2, "0")}
        <span className="text-ink-3"> · {era ? era.title : "Undated in the record"}</span>
      </p>
      <h2 className="display mt-2 whitespace-nowrap text-[clamp(2.75rem,6.4vw,5.75rem)] leading-[0.92] text-ink short-phone:mt-1 short-phone:text-[2.25rem]">{machine.model}</h2>
      <p className="data mt-4 flex items-center gap-2 text-sm text-ink-2 short-phone:mt-2">
        <StatusMark status={machine.introduced.status} />
        Introduced {factText(machine.introduced)}
        <span className="text-ink-3">({statusLabel[machine.introduced.status].toLowerCase()})</span>
      </p>
      <p className="mt-4 max-w-[40ch] text-lg leading-snug text-ink md:text-xl short-phone:mt-2 short-phone:text-base short-phone:leading-snug">{machine.summary}</p>
      <dl className="mt-6 grid max-w-md grid-cols-2 gap-x-6 gap-y-3 border-t border-rule pt-4 max-md:hidden md:max-lg:mt-4 md:max-lg:max-w-none md:max-lg:grid-cols-[1fr_1fr_2fr] short-desk:mt-4 short-desk:gap-y-2 short-desk:pt-3">
        {spec && (
          <div className="col-span-2 md:max-lg:col-span-1">
            <dt className="legend">Format</dt>
            <dd className="mt-0.5 text-ink-2">{spec}</dd>
          </div>
        )}
        <div>
          <dt className="legend">Tape speed</dt>
          <dd className="mt-0.5 text-ink-2">{factText(machine.specs.tapeSpeed)}</dd>
        </div>
        <div>
          <dt className="legend">Noise reduction</dt>
          <dd className="mt-0.5 text-ink-2">{factText(machine.specs.noiseReduction)}</dd>
        </div>
      </dl>
      <div className="mt-5 flex flex-wrap items-center gap-2 xl:gap-x-3 max-md:mt-4 short-phone:mt-3">
        {video && (
          <button type="button" className={ACTION + "btn-solid"} tabIndex={active ? 0 : -1} aria-label={`See the Fostex ${machine.model} in action (plays a video)`} onClick={() => onPlay({ id: video, model: machine.model })}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
            See it in action
          </button>
        )}
        <button type="button" className={ACTION + "btn-quiet bg-ground/70"} tabIndex={active ? 0 : -1} aria-label={`Read the story of the Fostex ${machine.model}`} onClick={() => onStory(machine)}>
          Story
        </button>
        {manual && (
          <a
            className={ACTION + "btn-quiet bg-ground/70"}
            href={manual.url}
            target="_blank"
            rel="noreferrer"
            tabIndex={active ? 0 : -1}
            title={`${manual.covers ?? machine.model} ${manual.kind}, on ManualsLib`}
            aria-label={`Read the Fostex ${machine.model} manual: ${manual.covers ?? machine.model} ${manual.kind} on ManualsLib (opens in a new tab)`}
          >
            <svg className="max-md:hidden" width="16" height="14" viewBox="0 0 16 14" aria-hidden="true"><path d="M8 2.5C6.5 1.3 4 1 1 1.2v10.3c3-.2 5.5 0 7 1.3 1.5-1.3 4-1.5 7-1.3V1.2c-3-.2-5.5.1-7 1.3Zm0 0v10.3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" /></svg>
            Manual
          </a>
        )}
        {photo && <PhotoCredit photo={photo} active={active} className="lg:hidden" />}
      </div>
    </motion.article>
  );
}

export function Timeline() {
  const track = useRef<HTMLDivElement>(null);
  // The server cannot know this preference, so the first render always matches its markup
  // and the machines remount (see their keys) once the preference is read.
  const prefersReduced = useReducedMotion();
  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(!!prefersReduced), [prefersReduced]);
  const { scrollYProgress } = useScroll({ target: track, offset: ["start start", "end end"] });
  const raw = useTransform(scrollYProgress, (v) => v * (N - 1));
  const p = useSpring(raw, { stiffness: 170, damping: 32, mass: 0.6, restDelta: 0.0005 });
  const head = useTransform(p, (v) => `${(v / (N - 1)) * 100}%`);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState<PlayingVideo | null>(null);
  const stopPlaying = useCallback(() => setPlaying(null), []);
  const [story, setStory] = useState<Machine | null>(null);
  const closeStory = useCallback(() => setStory(null), []);
  const sound = useTapeSound();

  useMotionValueEvent(raw, "change", (v) => {
    const next = Math.max(0, Math.min(N - 1, Math.round(v)));
    setActive((a) => (a === next ? a : next));
  });

  const scrollTo = useCallback((pos: number, behavior: ScrollBehavior) => {
    const el = track.current;
    if (!el) return;
    const range = el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: el.offsetTop + (range * Math.max(0, Math.min(N - 1, pos))) / (N - 1), behavior });
  }, []);
  const go = useCallback((i: number) => scrollTo(i, reduce ? "instant" : "smooth"), [scrollTo, reduce]);
  const place = useCallback((pos: number) => scrollTo(pos, "instant"), [scrollTo]);

  const { mode, press, wind } = useTransport({ raw, last: N - 1, reduce, place, settle: go });
  const winding = mode === "rewind" || mode === "forward";
  const travel = useTransform<number, number>([p, wind], ([v, w]) => (reduce ? 0 : tapeTravel(v) * (1 - w) + v * w));

  // Opening a panel or picking a machine stops the tape first.
  const halt = useCallback(() => {
    if (mode !== "stop") press("stop");
  }, [mode, press]);
  const play = useCallback((v: PlayingVideo) => { halt(); setPlaying(v); }, [halt]);
  const tell = useCallback((m: Machine) => { halt(); setStory(m); }, [halt]);
  const pick = useCallback((i: number) => { halt(); go(i); }, [halt, go]);

  // Left and right arrows step through the machines while the timeline is on screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest("input, textarea, [contenteditable]")) return;
      if (document.querySelector("dialog[open]")) return;
      const el = track.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.top > 1 || r.bottom < window.innerHeight - 1) return;
      if (e.key === "ArrowRight") { e.preventDefault(); pick(active + 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); pick(active - 1); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, pick]);

  const current = chronological[active];
  const tone = eraOf(current)?.tone ?? "undated";
  const light = toneLight[tone];

  return (
    <section id="timeline" aria-label="Timeline of Fostex open-reel machines" ref={track} className="relative" style={{ height: `${N * 100}svh` }}>
      {/* Snap points, one per machine, so a scroll settles on a whole machine */}
      {chronological.map((m, i) => (
        <span key={m.slug} aria-hidden="true" className="snap-point absolute inset-x-0 h-px" style={{ top: `${i * 100}svh` }} />
      ))}

      <div className="stage sticky top-0 h-[100svh] overflow-hidden">
        <AnimatePresence initial={false}>
          <motion.div
            key={tone}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{ background: `radial-gradient(55% 60% at ${light.x} 52%, ${light.color}, transparent 72%)` }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 1.2, ease: "easeInOut" }}
          />
        </AnimatePresence>

        <TapePath travel={travel} />

        {chronological.map((m, i) => (
          <MachineShot key={`${m.slug}-${reduce}`} machine={m} i={i} p={p} travel={travel} reduce={reduce} active={i === active} />
        ))}

        <div className="wrap pointer-events-none relative flex h-full flex-col pb-[6.5rem] pt-[5rem] max-lg:justify-end lg:justify-center lg:pb-[7rem] lg:pt-[4.5rem]">
          <div className="lg:w-[38%]">
            {/* Counter */}
            <div className="display text-[clamp(2.25rem,5vw,4.25rem)] leading-none text-amber max-lg:absolute max-lg:top-[5rem]" aria-hidden="true">
              <Counter value={current.timelineYear} />
            </div>
            {/* All texts share one grid cell, so the column is as tall as the longest */}
            <div className="pointer-events-auto mt-5 grid">
              {chronological.map((m, i) => (
                <MachineText key={`${m.slug}-${reduce}`} machine={m} i={i} p={p} wind={wind} reduce={reduce} active={i === active} onPlay={play} onStory={tell} />
              ))}
            </div>
          </div>
          <p className="sr-only" aria-live="polite">
            {winding ? "" : `${current.model}, ${current.timelineYear ?? "undated"}`}
          </p>
        </div>

        <div className="wrap absolute left-1/2 top-0 flex h-16 -translate-x-1/2 items-center justify-end">
          <MeterBridge travel={travel} mode={mode} reduce={reduce} sound={sound} />
        </div>

        {/* Scale: every machine on one line, the head follows the scroll */}
        <nav aria-label="Machines" className="absolute inset-x-0 bottom-0 border-t border-rule bg-ground/80 backdrop-blur-md">
          <div className="wrap flex items-center gap-3 py-4">
            <TransportKeys mode={mode} onPress={(m) => { sound.live.current?.key(); press(m); }} />
            <div className="relative h-14 flex-1 px-3">
              <div className="relative h-full">
                <div className="absolute inset-x-0 top-3 h-px bg-rule-2" aria-hidden="true" />
                <ol className="contents">
                  {chronological.map((m, i) => {
                    const on = i === active;
                    return (
                      <li key={m.slug} className="absolute top-0 -translate-x-1/2" style={{ left: `${(i / (N - 1)) * 100}%` }}>
                        <button
                          type="button"
                          onClick={() => pick(i)}
                          aria-current={on ? "true" : undefined}
                          aria-label={`${m.model}, ${m.timelineYear ?? "undated"}`}
                          className="group flex flex-col items-center px-1"
                        >
                          <span className={`block w-px transition-all duration-300 ${on ? "h-6 bg-amber" : "h-3 mt-1.5 bg-ink-3 group-hover:bg-ink"}`} />
                          <span
                            className={`data mt-1.5 whitespace-nowrap text-[0.66rem] transition-colors ${on ? "text-amber-2" : "text-ink-3 group-hover:text-ink"} ${on ? "" : "max-lg:hidden"}`}
                          >
                            {m.model}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ol>
                <motion.div
                  aria-hidden="true"
                  style={{ left: head }}
                  className="pointer-events-none absolute top-0 h-6 w-[3px] -translate-x-1/2 rounded-full bg-amber shadow-[0_0_0_4px_rgba(227,145,47,0.15)]"
                />
              </div>
            </div>
          </div>
        </nav>
      </div>
      <VideoDialog video={playing} onClose={stopPlaying} />
      <StoryDialog machine={story} onClose={closeStory} />
    </section>
  );
}
