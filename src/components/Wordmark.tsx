/** "Fostex Tape Museum", set in Russo One, the closest open face to the Fostex logotype. */
export function Wordmark({ className = "", compact = false }: { className?: string; compact?: boolean }) {
  if (compact)
    return (
      <span className={`display inline-flex items-baseline gap-[0.35em] ${className}`}>
        <span className="text-ember-logo">Fostex</span>
        <span className="text-ink">Tape Museum</span>
      </span>
    );
  return (
    <span className={`display block ${className}`}>
      <span className="block text-ember-logo">Fostex</span>
      <span className="block text-[0.46em] leading-[1.05] text-ink">Tape Museum</span>
    </span>
  );
}
