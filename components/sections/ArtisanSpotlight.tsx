import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Brush, HandHeart, MapPin, Sparkles } from "lucide-react";
import Reveal from "@/components/motion/Reveal";

const storyStats = [
  { label: "Craft School", value: "Madhubani" },
  { label: "Made For", value: "Modern Homes" },
  { label: "Technique", value: "Handmade" },
];

const craftNotes = [
  "Traditional Machhli, lotus, and Kohbar motifs preserved with natural mineral pigments.",
  "Art, textiles, and culinary delicacies unified under direct artisan provenance.",
  "Zero middlemen—transparent collector checkout with tracked packaging from Bihar.",
];

export default function ArtisanSpotlight() {
  return (
    <section
      id="artisan-story"
      className="relative border-t border-foreground/[0.06] py-12 md:py-20"
    >
      <div className="container mx-auto px-3 sm:px-4">
        <Reveal>
          <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-4 sm:p-7 lg:p-9">
            <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

            <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr] lg:items-center lg:gap-8">
              <div className="relative min-h-[260px] overflow-hidden rounded-xl border border-foreground/10 bg-zinc-900 sm:min-h-[380px]">
                <Image
                  src="/images/maithil-art-gallery-hero.png"
                  alt="Mithila artisan craft wall"
                  fill
                  sizes="(min-width: 1024px) 44vw, 100vw"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/30 to-transparent" />
                <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-zinc-950/75 px-3 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-md">
                  <MapPin className="h-3.5 w-3.5 text-amber-300" />
                  Darbhanga &amp; Madhubani
                </div>
                <div className="absolute bottom-3.5 left-3.5 right-3.5 rounded-xl border border-foreground/10 bg-zinc-950/85 p-3.5 backdrop-blur-xl sm:p-4">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-300">
                    Artisan Spotlight
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-foreground sm:text-lg">
                    Identity rooted in every brushstroke
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">
                    Every piece connects collector homes directly with regional Mithila studios.
                  </p>
                </div>
              </div>

              <div className="flex flex-col justify-center space-y-5 sm:space-y-6">
                <div className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                  <HandHeart className="h-3.5 w-3.5" />
                  Craft Provenance
                </div>

                <div>
                  <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                    More than a catalog—living folk heritage.
                  </h2>
                  <p className="mt-2.5 text-sm leading-6 text-zinc-400 sm:mt-3 sm:text-base">
                    MaithilHaat pairs regional craft integrity with modern digital commerce reliability, from variant discovery to live payment verification.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2 sm:gap-3">
                  {storyStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/70 p-2.5 sm:p-3.5"
                    >
                      <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                        {stat.label}
                      </p>
                      <p className="mt-1 truncate text-xs font-semibold text-foreground sm:text-sm">
                        {stat.value}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="space-y-2.5">
                  {craftNotes.map((note) => (
                    <div
                      key={note}
                      className="flex items-start gap-3 rounded-xl border border-foreground/[0.06] bg-zinc-900/50 p-3"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                      <p className="text-xs leading-5 text-zinc-300 sm:text-sm">
                        {note}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:gap-3">
                  <Link
                    href="/shop"
                    className="mh-press mh-shine inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-indigo-500 px-5 text-sm font-semibold text-white transition-colors hover:bg-indigo-400"
                  >
                    Explore Craft
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/wishlist"
                    className="mh-press inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-foreground/10 bg-zinc-900 px-5 text-sm font-medium text-zinc-200 transition-colors hover:border-foreground/20 hover:text-foreground"
                  >
                    <Brush className="h-4 w-4 text-zinc-400" />
                    Collector Shortlist
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
