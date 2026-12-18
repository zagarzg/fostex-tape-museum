"use client";

import { animate, useAnimationFrame, useMotionValue, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { TapeSound } from "./tapeSound";
import { VuMeter } from "./VuMeter";

export type Mode = "stop" | "play" | "rewind" | "forward";

/** Seconds the tour stays on a machine, and seconds it takes to reach the next. */
const DWELL = 6.5;
const LEG = 2.8;
/** Top winding speed, in machines per second. */
const WIND = 3;

/**
 * Runs the tape by scrolling the page, so the scale, the text and the machines all
 * follow as they do for a manual scroll. Anything the visitor scrolls wins: the tape
 * notices the page is not where it left it, and stops.
 */
export function useTransport({ raw, last, reduce, place, settle }: {
  /** Position on the timeline, in machines. */
  raw: MotionValue<number>;
  last: number;
  reduce: boolean;
  /** Puts the page at a position at once. */
  place: (pos: number) => void;
  /** Glides the page to a whole machine. */
  settle: (i: number) => void;
}) {
  const [mode, setMode] = useState<Mode>("stop");
  const thenPlay = useRef(false);
  /** 1 while winding: the tape then runs evenly instead of resting at each machine. */
  const wind = useMotionValue(0);

  useEffect(() => {
    const a = animate(wind, mode === "rewind" || mode === "forward" ? 1 : 0, { duration: 0.3 });
    return () => a.stop();
  }, [mode, wind]);

  useEffect(() => {
    if (mode === "stop") return;
    const root = document.documentElement;
    root.classList.add("tape-running");
    let pos = Math.max(0, Math.min(last, raw.get()));
    let speed = 0;
    const near = Math.round(pos);
    let target = Math.abs(pos - near) < 0.02 ? near : Math.ceil(pos);
    let dwell = 0.8;
    let then = performance.now();
    let left = NaN; // where the last frame put the page
    let id = 0;

    const frame = (now: number) => {
      const dt = Math.max(0, Math.min(0.05, (now - then) / 1000));
      then = now;
      if (Math.abs(window.scrollY - left) > 3) return setMode("stop");

      if (mode === "play") {
        if (pos < target) pos = reduce ? target : Math.min(target, pos + dt / LEG);
        else if ((dwell -= dt) <= 0) {
          if (target >= last) return setMode("stop");
          target += 1;
          dwell = DWELL;
        }
      } else {
        const end = mode === "forward" ? last : 0;
        const distance = Math.abs(end - pos);
        if (reduce || distance < 0.004) {
          place(end);
          const again = mode === "rewind" && thenPlay.current;
          thenPlay.current = false;
          return setMode(again ? "play" : "stop");
        }
        speed = Math.min(WIND, speed + dt * 4, Math.sqrt(distance * 7) + 0.05);
        pos += Math.sign(end - pos) * Math.min(distance, speed * dt);
      }
      place(pos);
      left = window.scrollY;
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      root.classList.remove("tape-running");
    };
  }, [mode, raw, last, reduce, place]);

  const press = useCallback((next: Mode) => {
    thenPlay.current = false;
    if (next === "play" && raw.get() > last - 0.02) {
      // At the end of the tape, Play winds back and starts the tour again.
      thenPlay.current = true;
      return setMode("rewind");
    }
    setMode(next);
    if (next === "stop") settle(Math.round(raw.get()));
  }, [raw, last, settle]);

  return { mode, press, wind };
}

const keys: { mode: Mode; label: string; icon: ReactNode }[] = [
  { mode: "rewind", label: "Rewind to the first machine", icon: <path d="M8.5 3.5v9L2 8zM14.5 3.5v9L8 8z" /> },
  { mode: "stop", label: "Stop", icon: <path d="M4 4h8v8H4z" /> },
  { mode: "play", label: "Play a tour of every machine", icon: <path d="M4.5 3v10L13 8z" /> },
  { mode: "forward", label: "Fast forward to the last machine", icon: <path d="M7.5 3.5v9L14 8zM1.5 3.5v9L8 8z" /> },
];

/** The four transport keys, joined like the keys of a tape deck. */
export function TransportKeys({ mode, onPress }: { mode: Mode; onPress: (m: Mode) => void }) {
  return (
    <div role="group" aria-label="Tape transport" className="transport">
      {keys.map((k) => (
        <button
          key={k.mode}
          type="button"
          className="transport-key"
          aria-label={k.label}
          title={k.label}
          aria-pressed={k.mode === "stop" ? undefined : mode === k.mode}
          onClick={() => onPress(k.mode)}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{k.icon}</svg>
        </button>
      ))}
    </div>
  );
}

const MUTED = "tape-sound-muted";
const GESTURES = ["pointerdown", "pointerup", "keydown"] as const;

/**
 * On by default. Browsers block audio until the visitor clicks, taps or presses a key,
 * so it starts with the first of those. Muting is remembered.
 */
export function useTapeSound() {
  const engine = useRef<TapeSound | null>(null);
  /** The engine while sound is on, otherwise null. */
  const live = useRef<TapeSound | null>(null);
  const [on, setOn] = useState(true);

  const start = useCallback(() => {
    live.current = engine.current ??= new TapeSound();
    return live.current.resume();
  }, []);

  const toggle = useCallback(() => {
    const next = !on;
    if (next) void start().then(() => live.current?.clunk());
    else {
      live.current?.suspend();
      live.current = null;
    }
    try { localStorage.setItem(MUTED, next ? "0" : "1"); } catch { /* storage is blocked: just not remembered */ }
    setOn(next);
  }, [on, start]);

  useEffect(() => {
    try { if (localStorage.getItem(MUTED) === "1") setOn(false); } catch { /* storage is blocked */ }
  }, []);

  useEffect(() => {
    if (!on) return;
    const stop = () => GESTURES.forEach((g) => window.removeEventListener(g, unlock));
    const unlock = () => void start().then(stop);
    GESTURES.forEach((g) => window.addEventListener(g, unlock));
    return stop;
  }, [on, start]);

  useEffect(() => {
    // Animation frames stop in a hidden tab, so the whirr would otherwise hang on its last note.
    const onHide = () => {
      if (document.hidden) live.current?.setSpeed(0);
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      engine.current?.close();
      engine.current = live.current = null;
    };
  }, []);

  return { on, toggle, live };
}

/** Smooth, irregular movement between -1 and 1, for needles that follow "music". */
const sway = (t: number, seed: number) => (Math.sin(t * 5.3 + seed) + Math.sin(t * 8.9 + seed * 2.1) + Math.sin(t * 13.7 + seed * 3.7)) / 3;

/** Two VU meters that follow the tape, and the switch for its sound. */
export function MeterBridge({ travel, mode, reduce, sound }: {
  travel: MotionValue<number>;
  mode: Mode;
  reduce: boolean;
  sound: ReturnType<typeof useTapeSound>;
}) {
  const leftLevel = useMotionValue(0);
  const rightLevel = useMotionValue(0);
  const was = useRef<number | null>(null);
  const speed = useRef(0);
  const running = useRef(false);

  useAnimationFrame((time, delta) => {
    const dt = Math.min(0.1, Math.max(0.001, delta / 1000));
    const now = travel.get();
    const instant = Math.abs(now - (was.current ?? now)) / dt;
    was.current = now;
    speed.current += (instant - speed.current) * (1 - Math.exp(-dt / 0.05));
    const s = speed.current;

    sound.live.current?.setSpeed(s);
    if (s > 0.25) running.current = true;
    else if (s < 0.03 && running.current) {
      running.current = false;
      sound.live.current?.clunk();
    }

    if (reduce) return;
    const t = time / 1000;
    const programme = s > 0.03 || mode === "play";
    const base = 0.5 + Math.min(0.22, s * 0.14);
    for (const [level, seed] of [[leftLevel, 0.4], [rightLevel, 2.9]] as const) {
      const aim = programme ? base + sway(t, seed) * 0.26 : 0;
      const step = (aim - level.get()) * (1 - Math.exp(-dt / 0.09));
      if (Math.abs(step) > 0.0005) level.set(level.get() + step);
    }
  });

  return (
    <div className="flex items-center gap-2 md:gap-3">
      <VuMeter level={leftLevel} className="h-auto w-14 max-[369px]:hidden md:w-[4.75rem]" />
      <VuMeter level={rightLevel} className="h-auto w-[4.75rem] max-md:hidden" />
      <button type="button" className="transport-key rounded-[10px] border border-rule-2" aria-pressed={sound.on} aria-label="Tape sound" title={sound.on ? "Turn tape sound off" : "Turn tape sound on"} onClick={sound.toggle}>
        <svg width="18" height="16" viewBox="0 0 18 16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <path d="M1.5 5.5v5h3l4 3.5V2l-4 3.5z" fill="currentColor" strokeLinejoin="round" />
          {sound.on ? <path d="M11.5 5.5c1.3 1.4 1.3 3.6 0 5M13.8 3.3c2.6 2.6 2.6 6.8 0 9.4" /> : <path d="m12 6 4 4m0-4-4 4" />}
        </svg>
      </button>
    </div>
  );
}
