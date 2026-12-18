"use client";

import { motion, type MotionValue } from "framer-motion";

/**
 * An open-reel spool drawn from a 10½-inch NAB reel: three windows, a hub,
 * and a pack of tape whose radius can grow or shrink as time moves.
 */
export function Reel({
  size = 160,
  pack = 0.72,
  packRadius,
  className = "",
  tone = "metal",
}: {
  size?: number;
  /** Tape pack radius as a share of the flange radius (0.3 – 0.95). */
  pack?: number;
  /** Live pack radius in viewBox units (17 – 46); replaces `pack`. */
  packRadius?: MotionValue<number>;
  className?: string;
  tone?: "metal" | "dark";
}) {
  const flange = tone === "metal" ? "#a39d92" : "#2c2924";
  const flangeEdge = tone === "metal" ? "#cfc9bd" : "#3d3832";
  const window = "#12100e";
  const r = 48;
  const packR = Math.max(17, Math.min(46, r * pack));

  // Three trapezoid windows, 120° apart.
  const windows = [0, 120, 240].map((deg) => (
    <path
      key={deg}
      transform={`rotate(${deg} 50 50)`}
      d="M 41 13 Q 50 10.5 59 13 L 56.5 31 Q 50 29.5 43.5 31 Z"
      fill={window}
    />
  ));

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* tape pack, visible through the windows */}
      <motion.circle cx="50" cy="50" r={packRadius ?? packR} fill="#3a2a1d" />
      <motion.circle cx="50" cy="50" r={packRadius ?? packR} fill="none" stroke="#4d3826" strokeWidth="0.6" />
      {/* flange with windows cut out */}
      <mask id={`reel-mask-${tone}`}>
        <rect width="100" height="100" fill="white" />
        {windows}
      </mask>
      <circle cx="50" cy="50" r={r} fill={flange} mask={`url(#reel-mask-${tone})`} />
      <circle cx="50" cy="50" r={r} fill="none" stroke={flangeEdge} strokeWidth="0.8" />
      {/* hub */}
      <circle cx="50" cy="50" r="12" fill="#151310" />
      <circle cx="50" cy="50" r="12" fill="none" stroke="#3b3630" strokeWidth="0.8" />
      {[0, 120, 240].map((deg) => (
        <rect key={deg} x="48.6" y="38.5" width="2.8" height="4.5" rx="0.6" fill="#3b3630" transform={`rotate(${deg} 50 50)`} />
      ))}
      <circle cx="50" cy="50" r="3.2" fill={flangeEdge} />
    </svg>
  );
}
