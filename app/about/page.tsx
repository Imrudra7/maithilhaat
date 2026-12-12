import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Award, HeartHandshake, MapPin, Palette, ShieldCheck, Sparkles, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About MaithilHaat — Mithila Art & Artisan Collective",
  description:
    "Discover the story behind MaithilHaat: connecting Darbhanga and Madhubani master artisans directly with collectors worldwide.",
};

const pillars = [
  {
    icon: Palette,
    title: "Authentic Craft Provenance",
    copy: "Every Madhubani painting, Sikki weave, and handloom textile is sourced directly from verified artisan families across Darbhanga and Madhubani.",
  },
  {
    icon: HeartHandshake,
    title: "Fair Artisan Attribution",
    copy: "We eliminate multi-layer middlemen so creators receive fair value, transparent recognition, and sustainable year-round livelihoods.",
  },
  {
    icon: ShieldCheck,
    title: "Museum-Grade Packaging",
    copy: "Each artwork is inspected, moisture-sealed, and shipped in protective rigid packaging with insured pan-India delivery.",
  },
  {
    icon: Award,
    title: "Curated Small Batches",
    copy: "No mass-printed reproductions. Subtle brushwork and natural pigment variations make every piece genuinely one of a kind.",
  },
];

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background pb-20 pt-8 sm:pt-12">
      <div className="container mx-auto max-w-5xl space-y-12 px-4">
        {/* Hero */}
        <section className="mh-surface-elevated mh-kohbar relative overflow-hidden rounded-3xl p-6 sm:p-10 md:p-12">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="max-w-3xl space-y-4">
            <p className="mh-eyebrow inline-flex items-center gap-2">
              <Sparkles className="h-3.5 w-3.5" />
              Our Story · Mithila Atelier
            </p>
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl md:text-5xl">
              Bringing the living heritage of <span className="mh-ink-gradient">Mithila</span> to modern homes.
            </h1>
            <p className="text-sm leading-7 text-zinc-400 sm:text-base">
              MaithilHaat was born in the cultural heartland of Darbhanga &amp; Madhubani, Bihar, with a simple
              conviction: centuries-old folk art deserves a contemporary, trustworthy home online—where collectors
              can discover authentic handmade pieces and artisans are celebrated as the masters they are.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild size="lg" className="rounded-full">
                <Link href="/shop">
                  Explore the Collection
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full">
                <Link href="/privacy-policy">Privacy &amp; Trust</Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="space-y-5">
          <div>
            <p className="mh-eyebrow">What Guides Us</p>
            <h2 className="mt-1 text-2xl font-semibold text-foreground sm:text-3xl">
              Crafted with integrity, delivered with care
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {pillars.map((item) => (
              <div
                key={item.title}
                className="mh-surface rounded-2xl p-5 transition-colors hover:border-indigo-500/35 sm:p-6"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500/12 text-indigo-500 dark:text-indigo-400">
                  <item.icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-zinc-400">{item.copy}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Studio Hub */}
        <section className="mh-surface rounded-3xl p-6 sm:p-8">
          <div className="grid gap-6 md:grid-cols-2 md:items-center">
            <div className="space-y-3">
              <p className="mh-eyebrow">Studio &amp; Fulfillment Hub</p>
              <h2 className="text-2xl font-semibold text-foreground">Rooted in Darbhanga, Bihar</h2>
              <p className="text-sm leading-6 text-zinc-400">
                Every order passes through our Darbhanga curation desk for quality verification, protective framing
                or archival wrapping, and tracked dispatch via trusted national couriers.
              </p>
            </div>
            <div className="space-y-3 rounded-2xl border border-foreground/[0.08] bg-card/70 p-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />
                <div>
                  <p className="font-semibold text-foreground">MaithilHaat Studio</p>
                  <p className="text-zinc-400">Darbhanga &amp; Madhubani Hub, Bihar, India — 846004</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <div>
                  <p className="font-semibold text-foreground">Support &amp; Custom Commissions</p>
                  <p className="font-mono text-xs text-indigo-500 dark:text-indigo-400">support@maithilart.in</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
