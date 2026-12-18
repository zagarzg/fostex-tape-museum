import { basePath } from "@/basePath";
export default function NotFound() {
  return (
    <div className="wrap flex min-h-[70svh] flex-col justify-center py-20">
      <p className="data text-amber-2">404</p>
      <h1 className="display mt-3 text-[clamp(3rem,7vw,5.5rem)] leading-[0.92]">End of tape</h1>
      <p className="mt-5 max-w-[46ch] text-lg text-ink-2">This page is not in the museum.</p>
      <a href={`${basePath}/`} className="btn btn-solid mt-8 self-start">
        Back to the timeline
      </a>
    </div>
  );
}
