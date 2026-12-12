"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Heart, Palette, ShoppingBag } from "lucide-react";
import { ProductResponse } from "@/types/product";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/context/WishlistContext";

interface ProductCardProps {
  product: ProductResponse;
}

const fallbackImage = "/images/maithil-art-gallery-hero.png";

export default function ProductCard({ product }: ProductCardProps) {
  const { isWishlisted, toggleItem } = useWishlist();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [popping, setPopping] = useState(false);

  const wishlisted = isWishlisted(product.id);

  const activeVariants = product.variants.filter((variant) => variant.isActive);
  const variants = activeVariants.length > 0 ? activeVariants : product.variants;
  const lowestSalePrice =
    variants.length > 0 ? Math.min(...variants.map((variant) => variant.salePrice)) : 0;
  const originalPrice =
    variants.find((variant) => variant.salePrice === lowestSalePrice)?.price || 0;
  const discount =
    originalPrice > lowestSalePrice
      ? Math.round(((originalPrice - lowestSalePrice) / originalPrice) * 100)
      : 0;
  const totalStock = variants.reduce((sum, v) => sum + (v.stockQuantity ?? 0), 0);
  const isOutOfStock = totalStock <= 0;

  const material = product.attributes?.material ?? product.attributes?.craft ?? product.type;
  const artist = product.attributes?.artist ?? product.attributes?.origin ?? "Maithil artisan";
  const imageSrc = imageFailed ? fallbackImage : product.imageUrl || fallbackImage;

  const handleWishlistClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setPopping(true);
    window.setTimeout(() => setPopping(false), 320);
    await toggleItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      imageUrl: imageSrc,
      price: originalPrice,
      salePrice: lowestSalePrice,
      categoryName: String(material),
    });
  };

  return (
    <article className="mh-card-hover group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 backdrop-blur-xl">
      {/* Top badges & wishlist */}
      <div className="pointer-events-none absolute inset-x-2.5 top-2.5 z-10 flex items-start justify-between gap-1.5 sm:inset-x-3 sm:top-3">
        <div className="flex flex-wrap gap-1">
          {discount > 0 && (
            <Badge className="border-emerald-500/30 bg-emerald-500/90 px-2 py-0.5 text-[10px] font-semibold text-zinc-950 backdrop-blur-md">
              -{discount}%
            </Badge>
          )}
          <Badge
            variant="secondary"
            className="hidden border-foreground/15 bg-zinc-950/75 text-[10px] text-zinc-200 backdrop-blur-md sm:inline-flex"
          >
            {isOutOfStock ? "Restocking" : "Handmade"}
          </Badge>
        </div>

        <button
          type="button"
          onClick={handleWishlistClick}
          aria-label={`Toggle ${product.name} wishlist`}
          className={`pointer-events-auto mh-press flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
            wishlisted
              ? "border-rose-500/45 bg-rose-500/20 text-rose-400"
              : "border-foreground/15 bg-zinc-950/75 text-zinc-300 hover:border-foreground/30 hover:text-foreground"
          } ${popping ? "mh-heart-pop" : ""}`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-400" : ""}`} />
        </button>
      </div>

      {/* Fixed Aspect Image Frame — Zero Layout Shift */}
      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-foreground/[0.06] bg-zinc-900">
          {!imageLoaded && <div className="mh-skeleton absolute inset-0" />}
          <img
            src={imageSrc}
            alt={product.name}
            onLoad={() => setImageLoaded(true)}
            onError={() => {
              setImageFailed(true);
              setImageLoaded(true);
            }}
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.03] ${
              imageLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
          <span className="pointer-events-none absolute bottom-3 right-3 hidden items-center gap-1 rounded-lg border border-foreground/15 bg-zinc-950/85 px-2.5 py-1 text-[11px] font-medium text-foreground opacity-0 backdrop-blur-md transition-opacity duration-200 group-hover:opacity-100 sm:inline-flex">
            Inspect <ArrowUpRight className="h-3 w-3" />
          </span>
        </div>
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-indigo-300">
            <Palette className="h-3 w-3 shrink-0" />
            <span className="truncate">{String(material)}</span>
          </div>

          <Link href={`/product/${product.slug}`} className="block">
            <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-4.5 tracking-tight text-zinc-100 transition-colors group-hover:text-indigo-300 sm:min-h-[2.5rem] sm:text-sm sm:leading-5">
              {product.name}
            </h3>
          </Link>

          <p className="hidden truncate text-xs text-zinc-500 sm:block">{String(artist)}</p>
        </div>

        <div className="mt-auto space-y-2.5 pt-1">
          <div className="flex flex-wrap items-baseline justify-between gap-1">
            <div className="flex items-baseline gap-1.5">
              <span className="mh-num font-mono text-sm font-semibold text-foreground sm:text-base">
                ₹{lowestSalePrice.toLocaleString()}
              </span>
              {discount > 0 && (
                <span className="mh-num font-mono text-[11px] text-zinc-500 line-through">
                  ₹{originalPrice.toLocaleString()}
                </span>
              )}
            </div>
            <span className="hidden font-mono text-[10px] text-zinc-500 sm:inline">
              {variants.length} {variants.length === 1 ? "edition" : "editions"}
            </span>
          </div>

          <Button
            asChild
            variant="secondary"
            size="sm"
            className="h-9 w-full justify-between rounded-lg border-foreground/[0.08] bg-zinc-800/85 px-2.5 text-xs font-medium text-zinc-200 hover:bg-indigo-500 hover:text-white sm:px-3"
          >
            <Link href={`/product/${product.slug}`}>
              <span className="inline-flex items-center gap-1.5 truncate">
                <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">
                  {isOutOfStock ? "View Details" : "Choose Piece"}
                </span>
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
            </Link>
          </Button>
        </div>
      </div>
    </article>
  );
}
