import Link from "next/link";
import Hero from "@/components/sections/Hero";
import QuickCategories from "@/components/sections/QuickCategories";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import MithilaShowcaseSlider from "@/components/sections/MithilaShowcaseSlider";
import ShopByOccasion from "@/components/sections/ShopByOccasion";
import ArtisanSpotlight from "@/components/sections/ArtisanSpotlight";
import TrustServiceBand from "@/components/sections/TrustServiceBand";
import Reveal from "@/components/motion/Reveal";
import { ArrowRight, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Hero />

      {/* Curated Categories + Showcase Bento Section */}
      <section className="relative border-b border-foreground/[0.06] py-12 md:py-20">
        <div className="container mx-auto space-y-8 px-3 sm:space-y-10 sm:px-4">
          <Reveal>
            <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-foreground/10 bg-zinc-900/80 px-3 py-1 text-xs font-medium text-zinc-300">
                  <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                  Curated Departments
                </div>
                <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  Art, textiles &amp; flavour—organized cleanly.
                </h2>
                <p className="max-w-xl text-sm leading-6 text-zinc-400 sm:text-base">
                  Browse categories curated directly from Bihar&apos;s artisan clusters without clutter. Smooth discovery, instant filtering, and verified stock counts.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {[
                    "Madhubani Paintings",
                    "Sikki Craft",
                    "Maithili Handloom",
                    "Regional Delicacies",
                  ].map((chip) => (
                    <span
                      key={chip}
                      className="rounded-lg border border-foreground/[0.08] bg-zinc-900/70 px-2.5 py-1 text-[11px] font-medium text-zinc-300 sm:px-3 sm:py-1.5 sm:text-xs"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>

              <MithilaShowcaseSlider />
            </div>
          </Reveal>

          <Reveal delayMs={90}>
            <QuickCategories />
          </Reveal>
        </div>
      </section>

      {/* Featured Drops */}
      <section className="relative py-12 md:py-20">
        <div className="container mx-auto px-3 sm:px-4">
          <Reveal>
            <div className="mb-7 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-indigo-400">
                  Latest Drops
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                  Featured Atelier Pieces
                </h2>
                <p className="mt-1 text-sm text-zinc-400">
                  Handpicked additions available for immediate dispatch.
                </p>
              </div>

              <Link
                href="/shop"
                className="mh-press inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-foreground/10 bg-zinc-900/75 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-foreground/20 hover:bg-zinc-800 hover:text-foreground"
              >
                Shop all products
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <FeaturedProducts />
          </Reveal>
        </div>
      </section>

      <ShopByOccasion />
      <ArtisanSpotlight />
      <TrustServiceBand />
    </div>
  );
}
