import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Gift, Home, Lamp, Palette, Sparkles } from "lucide-react";
import Reveal from "@/components/motion/Reveal";

const occasions = [
  {
    title: "Griha Pravesh Gifts",
    eyebrow: "New Home",
    copy: "Wall art, decor, and auspicious blessings tailored for modern living spaces.",
    image: "/images/maithil-art-gallery-hero.png",
    Icon: Home,
  },
  {
    title: "Kohbar Wedding Edit",
    eyebrow: "Ceremony",
    copy: "Sacred Kohbar geometry, lotus motifs, and heirloom wedding keepsakes.",
    image: "/images/mithila-kapra-showcase.png",
    Icon: Palette,
  },
  {
    title: "Festive Haat",
    eyebrow: "Festivals",
    copy: "Chhath, Diwali, and seasonal artisan boxes crafted with authentic ingredients.",
    image: "/images/mithila-thekua-showcase.png",
    Icon: Lamp,
  },
  {
    title: "Artisan Gifting",
    eyebrow: "Collector Box",
    copy: "Thoughtful handmade pieces carrying the story of Darbhanga & Madhubani.",
    image: "/images/mithila-aachar-showcase.png",
    Icon: Gift,
  },
];

export default function ShopByOccasion() {
  return (
    <section className="relative border-t border-foreground/[0.06] py-12 md:py-20">
      <div className="container mx-auto px-3 sm:px-4">
        <Reveal>
          <div className="mb-7 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl space-y-2.5 sm:space-y-3">
              <p className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Curated by Moment
              </p>
              <h2 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                Discover by occasion
              </h2>
              <p className="text-sm text-zinc-400 sm:text-base">
                Pick the moment you are celebrating and explore ready-to-gift Mithila craft edits.
              </p>
            </div>

            <Link
              href="/shop"
              className="mh-press inline-flex h-10 w-fit items-center gap-2 rounded-lg border border-foreground/10 bg-zinc-900/75 px-4 text-sm font-medium text-zinc-200 transition-colors hover:border-foreground/20 hover:bg-zinc-800 hover:text-foreground"
            >
              View full catalog
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
            {occasions.map((occasion) => (
              <Link
                key={occasion.title}
                href="/shop"
                className="mh-card-hover mh-press group relative min-h-[250px] overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900 sm:min-h-[320px]"
              >
                <Image
                  src={occasion.image}
                  alt={occasion.title}
                  fill
                  sizes="(min-width: 1280px) 25vw, (min-width: 420px) 50vw, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/60 to-zinc-950/20" />

                <div className="relative flex h-full min-h-[250px] flex-col justify-end p-4 sm:min-h-[320px] sm:p-5">
                  <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-foreground/15 bg-zinc-950/75 text-indigo-300 backdrop-blur-md sm:mb-3 sm:h-10 sm:w-10">
                    <occasion.Icon className="h-4 w-4" />
                  </div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-amber-300">
                    {occasion.eyebrow}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-foreground sm:text-lg">
                    {occasion.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-300 sm:line-clamp-none">
                    {occasion.copy}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-300 sm:mt-4">
                    Explore edit
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
