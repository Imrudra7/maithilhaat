"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  Loader2,
  Palette,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useWishlist } from "@/context/WishlistContext";
import { cartService } from "@/lib/services/cart-service";
import { productService } from "@/lib/services/product-service";
import { notify } from "@/lib/notify";

const fallbackImage = "/images/maithil-art-gallery-hero.png";

const wishlistMoods = [
  "Kohbar wall",
  "Sikki decor",
  "Madhubani painting",
  "Thekua box",
  "Maithili kapra",
];

export default function WishlistPage() {
  const { items, isLoading, removeItem, clearAll } = useWishlist();
  const [movingIds, setMovingIds] = useState<Record<string, boolean>>({});

  const handleMoveToCart = async (productId: string, slug: string, name: string) => {
    setMovingIds((prev) => ({ ...prev, [productId]: true }));
    try {
      const product = await productService.getProductBySlug(slug);
      const variant =
        product.variants.find((v) => v.isActive && v.stockQuantity > 0) ??
        product.variants.find((v) => v.isActive) ??
        product.variants[0];

      if (!variant || variant.stockQuantity <= 0) {
        notify.warning("Variant unavailable right now", {
          description: `Open ${name} to inspect available options.`,
        });
        return;
      }

      await cartService.addToCart({
        productId: product.id,
        variantId: variant.id,
        quantity: 1,
      });
    } catch (error) {
      console.error("Failed to move to cart:", error);
      notify.error("Could not add to bag", {
        description: "Please sign in or open the piece page to select an edition.",
      });
    } finally {
      setMovingIds((prev) => ({ ...prev, [productId]: false }));
    }
  };

  return (
    <main className="min-h-screen bg-background py-6 sm:py-10 md:py-12">
      <div className="container mx-auto max-w-5xl space-y-6 px-3 sm:space-y-8 sm:px-4">
        {/* Header */}
        <section className="mh-surface-elevated mh-fade-up relative overflow-hidden rounded-2xl p-5 sm:p-8">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-2.5">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/25 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-300">
                <Heart className="h-3.5 w-3.5 fill-rose-400" />
                Collector Shortlist
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Saved Wishlist{" "}
                <span className="mh-num ml-1.5 font-mono text-base font-normal text-zinc-400 sm:text-xl">
                  ({isLoading ? "..." : items.length})
                </span>
              </h1>
              <p className="max-w-xl text-xs leading-5 text-zinc-400 sm:text-sm sm:leading-6">
                Pieces you love are synced across your collector sessions—move any artwork directly to your bag whenever ready.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              {items.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={clearAll}
                  className="border-red-500/25 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Clear All
                </Button>
              )}
              <Button asChild size="sm">
                <Link href="/shop">
                  Explore Haat
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Wishlist Items Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-3 min-[380px]:grid-cols-2 sm:gap-4 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/50"
              >
                <Skeleton className="aspect-[4/3] w-full rounded-none border-0" />
                <div className="space-y-3 p-4">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-9 w-full rounded-lg" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <section className="mh-surface-elevated relative overflow-hidden rounded-2xl p-6 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10 text-rose-400">
              <Heart className="h-7 w-7" />
            </div>
            <h2 className="mt-5 text-xl font-semibold text-foreground sm:text-2xl">
              Your shortlist is empty
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-5 text-zinc-400 sm:text-sm sm:leading-6">
              Tap the heart icon on any Madhubani painting, Sikki piece, or regional delicacy to keep track of it here.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" className="rounded-xl">
                <Link href="/shop">
                  Browse Artworks
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-xl">
                <Link href="/">
                  <Palette className="h-4 w-4" />
                  Back Home
                </Link>
              </Button>
            </div>
          </section>
        ) : (
          <section className="mh-fade-in grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-3">
            {items.map((item) => {
              const isMoving = Boolean(movingIds[item.productId]);
              const salePrice = Number(item.salePrice ?? item.price ?? 0);
              const origPrice = Number(item.price ?? 0);
              const hasDiscount = origPrice > salePrice && salePrice > 0;

              return (
                <article
                  key={item.productId}
                  className="mh-card-hover group flex flex-col overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/60"
                >
                  <div className="relative aspect-[4/3] overflow-hidden border-b border-foreground/[0.06] bg-zinc-900">
                    <Link href={`/product/${item.productSlug}`} className="block h-full w-full">
                      <img
                        src={item.imageUrl || fallbackImage}
                        alt={item.productName}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = fallbackImage;
                        }}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.productName} from wishlist`}
                      className="mh-press absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-xl border border-foreground/15 bg-zinc-950/80 text-zinc-300 backdrop-blur-md hover:border-red-500/40 hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>

                    {item.categoryName && (
                      <Badge
                        variant="secondary"
                        className="absolute left-2.5 top-2.5 border-foreground/15 bg-zinc-950/80 text-[10px] backdrop-blur-md"
                      >
                        {item.categoryName}
                      </Badge>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-3.5 sm:p-4">
                    <Link href={`/product/${item.productSlug}`}>
                      <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold text-foreground transition-colors group-hover:text-indigo-300">
                        {item.productName}
                      </h3>
                    </Link>

                    {salePrice > 0 && (
                      <div className="flex items-baseline gap-2">
                        <span className="mh-num font-mono text-base font-semibold text-foreground">
                          ₹{salePrice.toLocaleString()}
                        </span>
                        {hasDiscount && (
                          <span className="mh-num font-mono text-xs text-zinc-500 line-through">
                            ₹{origPrice.toLocaleString()}
                          </span>
                        )}
                      </div>
                    )}

                    <div className="mt-auto pt-1">
                      <Button
                        type="button"
                        size="sm"
                        className="h-10 w-full rounded-xl text-xs font-semibold"
                        disabled={isMoving}
                        onClick={() =>
                          handleMoveToCart(item.productId, item.productSlug, item.productName)
                        }
                      >
                        {isMoving ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ShoppingBag className="h-3.5 w-3.5" />
                        )}
                        {isMoving ? "Adding..." : "Move to Bag"}
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
        )}

        {/* Mood Shortcuts */}
        <section className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-5 sm:p-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-widest text-indigo-400">
                <Sparkles className="h-3 w-3" /> Discover Moods
              </p>
              <h2 className="mt-1 text-lg font-semibold text-foreground">
                Explore curated craft themes
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {wishlistMoods.map((mood) => (
                <Link
                  key={mood}
                  href={`/shop?q=${encodeURIComponent(mood)}`}
                  className="mh-press rounded-lg border border-foreground/10 bg-zinc-950/70 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-indigo-500/35 hover:text-indigo-200"
                >
                  {mood}
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
