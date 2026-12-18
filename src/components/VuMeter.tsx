"use client";

import { useMotionValueEvent, type MotionValue } from "framer-motion";
import { useRef } from "react";

/** Node and browsers differ in the last digits of sin and cos, which would break hydration. */
const round = (n: number) => Math.round(n * 100) / 100;
const angle = (level: number) => -48 + Math.max(0, Math.min(1, level)) * 96;

/**
 * A VU meter face. The needle follows `level` (0 = −20 VU, 1 = +3 VU).
 * It is moved directly, without rendering, because it changes every frame.
 */
export function VuMeter({ level, label = "VU", className = "" }: { level: MotionValue<number>; label?: string; className?: string }) {
  const needle = useRef<SVGLineElement>(null);
  useMotionValueEvent(level, "change", (v) => needle.current?.setAttribute("transform", `rotate(${angle(v).toFixed(2)} 60 78)`));
  const marks = [-20, -10, -7, -5, -3, -2, -1, 0, 1, 2, 3];
  // Map VU marks onto the 96° arc the way a VU scale is laid out (not linear).
  const pos = (vu: number) => {
    const table: Record<number, number> = { [-20]: 0, [-10]: 0.24, [-7]: 0.36, [-5]: 0.46, [-3]: 0.58, [-2]: 0.65, [-1]: 0.72, 0: 0.8, 1: 0.87, 2: 0.935, 3: 1 };
    return -48 + table[vu] * 96;
  };

  return (
    <svg viewBox="0 0 120 72" className={className} aria-hidden="true">
      <rect x="1" y="1" width="118" height="70" rx="6" fill="#e9dcc0" />
      <rect x="1" y="1" width="118" height="70" rx="6" fill="none" stroke="#3a342c" strokeWidth="2" />
      {/* red zone */}
      <path d={arc(60, 78, 52, pos(0), 48)} fill="none" stroke="#b6452a" strokeWidth="3" />
      <path d={arc(60, 78, 52, -48, pos(0))} fill="none" stroke="#2b2620" strokeWidth="1" />
      {marks.map((m) => {
        const a = (pos(m) * Math.PI) / 180;
        const x1 = round(60 + Math.sin(a) * 52);
        const y1 = round(78 - Math.cos(a) * 52);
        const x2 = round(60 + Math.sin(a) * (m === 0 || m === -20 || m === 3 ? 44 : 47));
        const y2 = round(78 - Math.cos(a) * (m === 0 || m === -20 || m === 3 ? 44 : 47));
        return <line key={m} x1={x1} y1={y1} x2={x2} y2={y2} stroke={m >= 0 ? "#b6452a" : "#2b2620"} strokeWidth="1" />;
      })}
      <text x="60" y="52" textAnchor="middle" fontSize="8" fontFamily="var(--font-plex-mono)" fill="#2b2620" letterSpacing="1">
        {label}
      </text>
      <line ref={needle} x1="60" y1="78" x2="60" y2="20" stroke="#1d1a16" strokeWidth="1.8" transform={`rotate(${angle(0)} 60 78)`} />
      <rect x="1" y="60" width="118" height="11" rx="0" fill="#2a2621" />
      <rect x="1" y="60" width="118" height="11" fill="none" />
    </svg>
  );
}

function arc(cx: number, cy: number, r: number, fromDeg: number, toDeg: number) {
  const p = (d: number) => {
    const a = (d * Math.PI) / 180;
    return `${round(cx + Math.sin(a) * r)} ${round(cy - Math.cos(a) * r)}`;
  };
  return `M ${p(fromDeg)} A ${r} ${r} 0 0 1 ${p(toDeg)}`;
}
