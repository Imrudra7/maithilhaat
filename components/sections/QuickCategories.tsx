"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Brush, Gem, Home, PackageOpen, Shirt, Sparkles } from "lucide-react";
import { productService } from "@/lib/services/product-service";
import { CategoryResponse } from "@/types/product";
import { Skeleton } from "@/components/ui/skeleton";

const categoryStyles = [
  {
    Icon: Brush,
    accent: "border-indigo-500/25 bg-indigo-500/15 text-indigo-300",
    motif: "Machhli rekha",
  },
  {
    Icon: Shirt,
    accent: "border-emerald-500/25 bg-emerald-500/15 text-emerald-300",
    motif: "Sikki sparsh",
  },
  {
    Icon: Home,
    accent: "border-sky-500/25 bg-sky-500/15 text-sky-300",
    motif: "Aangan sajawat",
  },
  {
    Icon: Gem,
    accent: "border-violet-500/25 bg-violet-500/15 text-violet-300",
    motif: "Kohbar rang",
  },
  {
    Icon: Sparkles,
    accent: "border-amber-500/25 bg-amber-500/15 text-amber-300",
    motif: "Haat pasand",
  },
];

function flattenCategories(categories: CategoryResponse[]): CategoryResponse[] {
  return categories.flatMap((category) => [
    category,
    ...flattenCategories(category.children ?? []),
  ]);
}

export default function QuickCategories() {
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await productService.getCategoryTree();
        setCategories(data);
      } catch (error) {
        console.error("Categories load fail!", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const visibleCategories = useMemo(
    () =>
      flattenCategories(categories)
        .filter((category) => category.active)
        .slice(0, 8),
    [categories]
  );

  useEffect(() => {
    if (loading || isPaused || visibleCategories.length <= 1) return;

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) return;

    const intervalId = window.setInterval(() => {
      const scroller = scrollerRef.current;
      const firstCard = scroller?.firstElementChild as HTMLElement | null;
      if (!scroller || !firstCard) return;

      const gap = Number.parseFloat(
        window.getComputedStyle(scroller).columnGap || "0"
      );
      const step = firstCard.offsetWidth + gap;
      const loopWidth = step * visibleCategories.length;
      const currentLeft =
        scroller.scrollLeft >= loopWidth
          ? scroller.scrollLeft - loopWidth
          : scroller.scrollLeft;
      const nextLeft = currentLeft + step;

      if (currentLeft !== scroller.scrollLeft) {
        scroller.scrollLeft = currentLeft;
      }

      scroller.scrollTo({
        left: nextLeft,
        behavior: "smooth",
      });

      if (nextLeft >= loopWidth) {
        window.setTimeout(() => {
          if (!scrollerRef.current || isPaused) return;
          scrollerRef.current.scrollLeft = nextLeft - loopWidth;
        }, 850);
      }
    }, 3600);

    return () => window.clearInterval(intervalId);
  }, [isPaused, loading, visibleCategories.length]);

  if (loading) {
    return (
      <div className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-28 w-[205px] shrink-0 rounded-2xl sm:h-32 sm:w-[290px]"
          />
        ))}
      </div>
    );
  }

  if (visibleCategories.length === 0) {
    return (
      <div className="flex min-h-28 items-center justify-center gap-3 rounded-2xl border border-dashed border-foreground/10 bg-zinc-900/40 px-6 text-sm text-zinc-400 sm:min-h-32">
        <PackageOpen className="h-5 w-5 text-indigo-400" />
        <span>Categories are being curated for this drop.</span>
      </div>
    );
  }

  const loopList =
    visibleCategories.length > 2
      ? [...visibleCategories, ...visibleCategories]
      : visibleCategories;

  return (
    <div
      ref={scrollerRef}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
    >
      {loopList.map((category, index) => {
        const style = categoryStyles[index % categoryStyles.length];
        return (
          <Link
            key={`${category.id}-${index}`}
            href={`/shop?categoryId=${category.id}`}
            className="mh-card-hover mh-press group flex h-28 w-[205px] shrink-0 snap-start flex-col justify-between rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-3.5 backdrop-blur-xl sm:h-32 sm:w-[290px] sm:p-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl border sm:h-10 sm:w-10 ${style.accent}`}
              >
                <style.Icon className="h-4 w-4" />
              </div>
              <span className="font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                {style.motif}
              </span>
            </div>

            <div className="flex items-end justify-between gap-2">
              <h3 className="truncate text-sm font-semibold text-zinc-100 transition-colors group-hover:text-indigo-300 sm:text-base">
                {category.name}
              </h3>
              <ArrowRight className="h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-1 group-hover:text-indigo-300" />
            </div>
          </Link>
        );
      })}
    </div>
  );
}
