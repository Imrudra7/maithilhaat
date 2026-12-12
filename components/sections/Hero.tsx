import Link from "next/link";
import { ArrowRight, Compass, ShieldCheck, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-foreground/[0.08] bg-background py-8 sm:py-14 lg:py-20">
      {/* Subtle technical grid & breathing ambient glow */}
      <div className="mh-grid-bg pointer-events-none absolute inset-0 opacity-70" />
      <div className="mh-ambient-breathe pointer-events-none absolute -top-24 left-1/4 h-80 w-80 rounded-full bg-indigo-500/15 blur-[110px]" />
      <div className="mh-ambient-breathe pointer-events-none absolute bottom-0 right-1/6 h-64 w-64 rounded-full bg-amber-500/10 blur-[100px]" />

      <div className="container relative mx-auto px-3 sm:px-4">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          {/* Left Column */}
          <div className="mh-fade-up space-y-5 sm:space-y-6">
            <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1.5 text-[11px] font-medium text-indigo-300 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Authentic Mithila Atelier · Direct from Bihar</span>
            </div>

            <div className="space-y-2.5 sm:space-y-3">
              <p
                lang="mai-Tirh"
                className="maithil-display text-2xl font-bold tracking-tight text-amber-200/90 sm:text-4xl"
              >
                𑒧𑒹𑒟𑒱𑒪𑒮𑒰𑒞
              </p>
              <h1 className="text-[2rem] font-semibold leading-[1.12] tracking-tight text-foreground sm:text-5xl lg:text-6xl lg:leading-[1.06]">
                Handcrafted Mithila art,{" "}
                <span className="bg-gradient-to-r from-indigo-300 via-violet-300 to-amber-200 bg-clip-text text-transparent">
                  curated cleanly.
                </span>
              </h1>
            </div>

            <p className="max-w-xl text-sm leading-6 text-zinc-400 sm:text-lg sm:leading-7">
              Handpicked Madhubani paintings, Sikki grass decor, Maithili handloom, and artisanal food traditions—built with craft provenance and frictionless checkout.
            </p>

            <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:items-center sm:gap-3">
              <Button
                asChild
                size="lg"
                className="mh-shine h-12 rounded-xl px-6 text-sm font-semibold sm:h-11"
              >
                <Link href="/shop">
                  Shop Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-xl px-6 text-sm font-semibold sm:h-11"
              >
                <a href="#artisan-story">
                  <Compass className="h-4 w-4 text-zinc-400" />
                  Artisan Provenance
                </a>
              </Button>
            </div>

            {/* Responsive Telemetry Strip — compact on 320px phones */}
            <div className="grid max-w-lg grid-cols-3 gap-2 border-t border-foreground/[0.08] pt-5 sm:gap-4 sm:pt-6">
              <div className="min-w-0">
                <p className="mh-num font-mono text-base font-semibold text-foreground sm:text-xl">
                  100%
                </p>
                <p className="truncate text-[11px] text-zinc-500 sm:text-xs">
                  Handmade craft
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-base font-semibold text-foreground sm:text-xl">
                  Bihar
                </p>
                <p className="truncate text-[11px] text-zinc-500 sm:text-xs">
                  Darbhanga studio
                </p>
              </div>
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-mono text-sm font-semibold text-emerald-400 sm:text-xl">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
                  <span className="truncate">Verified</span>
                </p>
                <p className="truncate text-[11px] text-zinc-500 sm:text-xs">
                  Insured dispatch
                </p>
              </div>
            </div>
          </div>

          {/* Right Column */}
          <div className="mh-fade-up-delay-1 relative">
            <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-1.5 sm:p-2">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-900">
                <img
                  src="/images/maithil-art-gallery-hero.png"
                  alt="Mithila art gallery with handmade paintings and natural pigments"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.02]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/20 to-transparent" />

                <div className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-zinc-950/75 px-2.5 py-1 text-[10px] font-medium text-zinc-200 backdrop-blur-md sm:left-4 sm:top-4 sm:px-3 sm:text-[11px]">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                  Gallery Archive · 2026
                </div>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2.5 rounded-xl border border-foreground/10 bg-zinc-950/85 p-3 backdrop-blur-xl sm:bottom-4 sm:left-4 sm:right-4 sm:p-3.5">
                  <div className="min-w-0">
                    <p className="font-mono text-[9px] uppercase tracking-widest text-indigo-300 sm:text-[10px]">
                      Featured Medium
                    </p>
                    <p className="mt-0.5 truncate text-xs font-semibold text-foreground sm:text-sm">
                      Kachni &amp; Bharni Pigments on Handmade Paper
                    </p>
                  </div>
                  <Link
                    href="/shop"
                    className="shrink-0 rounded-lg border border-foreground/15 bg-foreground/10 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-white hover:text-zinc-950 sm:px-3"
                  >
                    Explore
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
