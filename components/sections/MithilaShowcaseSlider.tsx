"use client";

import React, { useEffect, useState } from "react";
import { MapPin, Palette } from "lucide-react";

const showcaseSlides = [
  {
    title: "Madhubani Painting",
    subtitle: "Machhli, kamal aur kohbar rekha",
    tag: "Kala",
    image: "/images/maithil-art-gallery-hero.png",
  },
  {
    title: "Ghar ka Aachar",
    subtitle: "Sarson tel, masala aur mitti ki khushboo",
    tag: "Swaad",
    image: "/images/mithila-aachar-showcase.png",
  },
  {
    title: "Thekua Prasad",
    subtitle: "Chhath wali mithaas, haath se bana",
    tag: "Parampara",
    image: "/images/mithila-thekua-showcase.png",
  },
  {
    title: "Maithili Kapra",
    subtitle: "Cotton, rang aur lok-chitra ka sparsh",
    tag: "Kapra",
    image: "/images/mithila-kapra-showcase.png",
  },
];

export default function MithilaShowcaseSlider() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const intervalId = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % showcaseSlides.length);
    }, 3600);

    return () => window.clearInterval(intervalId);
  }, [isPaused]);

  const activeSlide = showcaseSlides[activeIndex];

  return (
    <div
      className="mh-surface-elevated relative min-h-[300px] overflow-hidden rounded-2xl p-2"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
    >
      <div className="relative h-full min-h-[284px] overflow-hidden rounded-xl bg-zinc-900">
        {showcaseSlides.map((slide, index) => (
          <img
            key={slide.image}
            src={slide.image}
            alt={`${slide.title} showcase`}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-out ${
              index === activeIndex ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-zinc-950/25 to-zinc-950/20" />

        <div className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-foreground/15 bg-zinc-950/75 px-3 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-md">
          <MapPin className="h-3 w-3 text-amber-300" />
          Bihar se
        </div>

        <div className="absolute right-3.5 top-3.5 rounded-full border border-indigo-400/25 bg-indigo-500/20 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-indigo-200 backdrop-blur-md">
          {activeSlide.tag}
        </div>

        <div className="absolute bottom-3.5 left-3.5 right-3.5 space-y-3">
          <div className="flex items-center gap-3 rounded-xl border border-foreground/10 bg-zinc-950/80 px-3.5 py-2.5 backdrop-blur-xl">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/20 text-indigo-300">
              <Palette className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">
                {activeSlide.title}
              </p>
              <p className="truncate text-xs text-zinc-400">
                {activeSlide.subtitle}
              </p>
            </div>
          </div>

          <div className="flex gap-1.5 pl-1">
            {showcaseSlides.map((slide, index) => (
              <button
                key={slide.title}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show ${slide.title}`}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  index === activeIndex
                    ? "w-7 bg-indigo-400"
                    : "w-2 bg-foreground/30 hover:bg-foreground/60"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
