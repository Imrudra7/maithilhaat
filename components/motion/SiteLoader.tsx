import { Sparkles } from "lucide-react";

export default function SiteLoader() {
  return (
    <main className="relative flex min-h-[75svh] items-center justify-center overflow-hidden px-4 py-16">
      <div className="mh-grid-bg pointer-events-none absolute inset-0 opacity-60" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500/12 blur-[90px]" />

      <section className="relative w-full max-w-sm overflow-hidden rounded-2xl border border-foreground/10 bg-zinc-900/75 p-7 text-center shadow-[0_24px_80px_-24px_rgba(0,0,0,0.9)] backdrop-blur-2xl">
        <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/15 text-indigo-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>

        <p className="mt-5 font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-indigo-300">
          MaithilHaat
        </p>
        <h1 className="mt-2 text-lg font-semibold tracking-tight text-foreground">
          Loading storefront
        </h1>
        <p className="mt-1.5 text-sm text-zinc-400">
          Curating handcrafted Mithila pieces &amp; collections...
        </p>

        <div className="mt-6 flex justify-center gap-1.5">
          <span className="mh-loader-dot h-2 w-2 rounded-full bg-indigo-400" />
          <span className="mh-loader-dot h-2 w-2 rounded-full bg-violet-400" />
          <span className="mh-loader-dot h-2 w-2 rounded-full bg-amber-400" />
        </div>
      </section>
    </main>
  );
}
