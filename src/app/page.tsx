import { chronological, datedYears } from "@/data/machines";
import { Timeline } from "@/components/Timeline";
import { Reel } from "@/components/Reel";
import { Wordmark } from "@/components/Wordmark";

export default function Home() {
  const first = datedYears[0];
  const last = datedYears[datedYears.length - 1];

  return (
    <>
      <section className="wrap relative flex min-h-[100svh] flex-col justify-center pb-16 pt-28" aria-labelledby="hero-heading">
        <Reel size={240} pack={0.8} className="spin-slow pointer-events-none absolute -right-24 top-1/2 -z-10 h-[34rem] w-[34rem] -translate-y-1/2 opacity-[0.07] md:-right-10 md:h-[44rem] md:w-[44rem]" />
        <h1 id="hero-heading" className="leading-[0.88]">
          <Wordmark className="text-[clamp(4.5rem,15vw,13rem)]" />
        </h1>
        <p className="mt-8 max-w-[34ch] text-xl leading-snug text-ink md:text-2xl">
          Every Fostex open-reel machine, {first} to {last}. {chronological.length} recorders, one at a time.
        </p>
        <p className="mt-3 max-w-[46ch] text-ink-2">Foster Electric started the Fostex brand in 1973. Eight years later it built its first tape machines.</p>
        <a href="#timeline" className="data mt-14 inline-flex items-center gap-3 self-start text-sm uppercase tracking-[0.12em] text-ink-2 hover:text-amber-2">
          <span className="scroll-cue relative block h-10 w-6 rounded-full border border-rule-2" aria-hidden="true" />
          Scroll to roll the tape
        </a>
      </section>

      <Timeline />

      <footer className="wrap border-t border-rule py-12">
        <p className="max-w-[70ch] text-sm leading-relaxed text-ink-3">
          An independent fan museum, not affiliated with Fostex or Foster Electric. Fostex is a trademark of Foster Electric Co., Ltd. Photographs belong to the
          pages credited under each machine; backgrounds have been removed. Dates and specifications are sourced and labelled by confidence.
        </p>
      </footer>
    </>
  );
}
