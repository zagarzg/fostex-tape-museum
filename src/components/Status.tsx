import type { Fact, Status } from "@/data/types";

export const statusLabel: Record<Status, string> = {
  confirmed: "Confirmed",
  reported: "Reported",
  estimated: "Estimated",
  disputed: "Disputed",
  unknown: "Unknown",
};

export const statusHelp: Record<Status, string> = {
  confirmed: "Stated by a primary document or by two or more independent sources that agree.",
  reported: "Stated by a single secondary source.",
  estimated: "Inferred, for example from the date of the earliest dated review.",
  disputed: "Sources disagree. The note explains how.",
  unknown: "No reliable source found yet.",
};

/** A small mark drawn from meter conventions: filled for confirmed, ring for reported, dashed for estimated. */
export function StatusMark({ status, className = "" }: { status: Status; className?: string }) {
  const common = { width: 10, height: 10, viewBox: "0 0 10 10", className: `inline-block shrink-0 ${className}`, "aria-hidden": true } as const;
  switch (status) {
    case "confirmed":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="4" fill="var(--color-meter)" />
        </svg>
      );
    case "reported":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="3.4" fill="none" stroke="var(--color-meter)" strokeWidth="1.4" />
        </svg>
      );
    case "estimated":
      return (
        <svg {...common}>
          <circle cx="5" cy="5" r="3.4" fill="none" stroke="var(--color-amber)" strokeWidth="1.4" strokeDasharray="2 1.6" />
        </svg>
      );
    case "disputed":
      return (
        <svg {...common}>
          <path d="M5 1 L9 9 L1 9 Z" fill="var(--color-ember)" />
        </svg>
      );
    default:
      return (
        <svg {...common}>
          <line x1="1.5" y1="5" x2="8.5" y2="5" stroke="var(--color-ink-3)" strokeWidth="1.4" />
        </svg>
      );
  }
}

export function StatusTag({ status }: { status: Status }) {
  return (
    <span className="inline-flex items-center gap-1.5 legend !text-[0.6875rem]" title={statusHelp[status]}>
      <StatusMark status={status} />
      {statusLabel[status]}
    </span>
  );
}

/** Prints a fact's value, or "Unknown" in a muted voice. */
export function factText<T>(fact: Fact<T> | undefined, format?: (v: T) => string) {
  if (!fact || fact.status === "unknown" || fact.value === undefined) return "Unknown";
  return format ? format(fact.value) : String(fact.value);
}

export function StatusLegend({ className = "" }: { className?: string }) {
  const order: Status[] = ["confirmed", "reported", "estimated", "disputed", "unknown"];
  return (
    <dl className={`grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-5 ${className}`}>
      {order.map((s) => (
        <div key={s} className="flex gap-2.5">
          <dt className="pt-[0.45rem]">
            <StatusMark status={s} />
            <span className="sr-only">{statusLabel[s]}</span>
          </dt>
          <dd className="text-sm leading-snug text-ink-2">
            <span className="block text-ink font-semibold">{statusLabel[s]}</span>
            {statusHelp[s]}
          </dd>
        </div>
      ))}
    </dl>
  );
}
