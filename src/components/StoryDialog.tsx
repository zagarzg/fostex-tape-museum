"use client";

import type { ReactNode } from "react";
import { sourceById } from "@/data/sources";
import type { Fact, Machine, Specs, Status } from "@/data/types";
import { Modal } from "./Modal";
import { StatusMark, factText, statusHelp, statusLabel } from "./Status";

const specLabels: Record<keyof Specs, string> = {
  recordingFormat: "Recording format",
  tracks: "Tracks",
  tapeWidth: "Tape width",
  tapeSpeed: "Tape speed",
  varispeed: "Varispeed",
  reelSize: "Reel size",
  tapeType: "Tape type",
  heads: "Heads",
  noiseReduction: "Noise reduction",
  frequencyResponse: "Frequency response",
  signalToNoise: "Signal-to-noise",
  crosstalk: "Crosstalk",
  wowFlutter: "Wow and flutter",
  distortion: "Distortion",
  inputsOutputs: "Inputs and outputs",
  connectivity: "Connections",
  locator: "Locator",
  dimensions: "Dimensions",
  weight: "Weight",
  power: "Power",
};

type AnyFact = Fact<unknown>;
const known = (f: AnyFact | undefined) => !!f && f.status !== "unknown" && f.value !== undefined;

/** Everything the archive knows about one machine: its history, its specifications and where each comes from. */
export function StoryDialog({ machine, onClose }: { machine: Machine | null; onClose: () => void }) {
  return (
    <Modal open={!!machine} title={machine ? `Fostex ${machine.model}` : "Story"} className="modal-story" onClose={onClose}>
      {machine && <Story machine={machine} />}
    </Modal>
  );
}

function Story({ machine }: { machine: Machine }) {
  const { context, significance, innovations, lineage } = machine.history;

  const all: [string, AnyFact | undefined][] = [
    ["Introduced", machine.introduced],
    ["Production", machine.production],
    ...(Object.keys(specLabels) as (keyof Specs)[]).map((k): [string, AnyFact | undefined] => [specLabels[k], machine.specs[k]]),
  ];
  const rows = all.filter((r): r is [string, AnyFact] => known(r[1]));
  const missing = all.filter(([, f]) => f && !known(f)).map(([label]) => label.toLowerCase());
  const marks = [...new Set(rows.map(([, f]) => f.status))] as Status[];
  const sources = machine.sources.flatMap((id) => sourceById.get(id) ?? []);

  return (
    <div className="modal-scroll" tabIndex={0} role="region" aria-label={`Story of the ${machine.model}`}>
      <p className="max-w-[52ch] text-lg leading-snug text-ink md:text-xl">{machine.summary}</p>

      <div className="mt-8 grid gap-x-12 gap-y-10 lg:grid-cols-2">
        <div className="space-y-7">
          {context && <Chapter title="The time"><p>{context.text}</p></Chapter>}
          {significance && <Chapter title="Why it matters"><p>{significance.text}</p></Chapter>}
          {innovations && (
            <Chapter title="What was new">
              <ul className="list-disc space-y-2 pl-5 marker:text-amber">
                {innovations.map((n) => <li key={n.text}>{n.text}</li>)}
              </ul>
            </Chapter>
          )}
          {lineage && <Chapter title="Before and after"><p>{lineage.text}</p></Chapter>}
        </div>

        <section>
          <h3 className="display text-lg text-ink">Specifications</h3>
          <dl className="mt-3 divide-y divide-rule border-y border-rule">
            {rows.map(([label, f]) => (
              <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-x-4 py-2.5 text-[0.95rem] leading-snug md:grid-cols-[9rem_1fr]">
                <dt className="text-ink-3">{label}</dt>
                <dd className="flex gap-2.5 text-ink">
                  <span className="pt-px" title={statusLabel[f.status]}>
                    <StatusMark status={f.status} />
                    <span className="sr-only">{statusLabel[f.status]}: </span>
                  </span>
                  <span>
                    {factText(f)}
                    {f.note && <span className="mt-1 block text-sm text-ink-3">{f.note}</span>}
                  </span>
                </dd>
              </div>
            ))}
          </dl>
          {missing.length > 0 && <p className="mt-3 text-sm text-ink-3">No source found yet for: {missing.join(", ")}.</p>}
          <ul className="mt-4 space-y-1.5 text-sm text-ink-3">
            {marks.map((s) => (
              <li key={s} className="flex gap-2.5">
                <StatusMark status={s} className="mt-[0.4rem]" />
                <span><span className="text-ink-2">{statusLabel[s]}.</span> {statusHelp[s]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="mt-10 border-t border-rule pt-5">
        <h3 className="display text-lg text-ink">Sources</h3>
        <ul className="mt-3 grid gap-x-12 gap-y-2 text-sm text-ink-2 lg:grid-cols-2">
          {sources.map((s) => (
            <li key={s.id}>
              <a className="prose-link" href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
              <span className="text-ink-3">, {s.publisher}{s.date && s.kind === "magazine" ? `, ${s.date}` : ""}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Chapter({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 className="display text-lg text-ink">{title}</h3>
      <div className="mt-2 max-w-[58ch] leading-relaxed text-ink-2">{children}</div>
    </section>
  );
}
