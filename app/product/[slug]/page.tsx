"use client";

import React, { useEffect, useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Heart,
  Loader2,
  Palette,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { productService } from "@/lib/services/product-service";
import { ProductResponse, ProductVariantResponse } from "@/types/product";
import { notify } from "@/lib/notify";
import { cartService } from "@/lib/services/cart-service";
import { useWishlist } from "@/context/WishlistContext";
import { ProductReviewsSection } from "@/components/product/ProductReviewsSection";
import ProductCard from "@/components/cards/ProductCard";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

const fallbackImage = "/images/maithil-art-gallery-hero.png";

const mockReviewSummary = {
  averageRating: 4.7,
  verdict: "Collector Favorite",
  reviewsCount: 214,
  ratingBreakdown: [
    { label: "Craftsmanship", rating: 4.8 },
    { label: "Color Finish", rating: 4.6 },
    { label: "Packaging", rating: 4.7 },
    { label: "Delivery Care", rating: 4.5 },
  ],
};

const mockReviews = [
  {
    id: "review-1",
    rating: 5,
    title: "Museum-grade packaging & rich finish",
    comment:
      "Natural pigments look crisp in warm indoor light and the piece arrived completely intact.",
    reviewer: "Verified collector",
    age: "2 weeks ago",
  },
  {
    id: "review-2",
    rating: 4,
    title: "Authentic detailing",
    comment:
      "Texture and brushwork match the listing closely. Added instant character to our living space.",
    reviewer: "MaithilHaat buyer",
    age: "1 month ago",
  },
];

function getApiMessage(error: unknown, fallback: string) {
  if (error && typeof error === "object" && "response" in error) {
    const response = (error as { response?: { data?: { message?: string } } }).response;
    return response?.data?.message || fallback;
  }
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message?: string }).message || fallback);
  }
  return fallback;
}

function ProductDetailSkeleton() {
  return (
    <main className="min-h-screen bg-background py-6 sm:py-8">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4">
        <Skeleton className="mb-5 h-4 w-48" />
        <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="space-y-4">
            <Skeleton className="aspect-square w-full rounded-2xl" />
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <Skeleton className="h-16 rounded-xl sm:h-20" />
              <Skeleton className="h-16 rounded-xl sm:h-20" />
              <Skeleton className="h-16 rounded-xl sm:h-20" />
            </div>
          </div>
          <div className="space-y-5 rounded-2xl border border-foreground/[0.08] bg-zinc-900/50 p-5 sm:p-6">
            <Skeleton className="h-5 w-28 rounded-full" />
            <Skeleton className="h-9 w-3/4" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-28 w-full rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function ProductPage() {
  const { slug } = useParams();
  const router = useRouter();
  const { isWishlisted, toggleItem } = useWishlist();

  const [product, setProduct] = useState<ProductResponse | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariantResponse | null>(
    null
  );
  const [relatedProducts, setRelatedProducts] = useState<ProductResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingToCart, setIsAddingToCart] = useState(false);
  const [popping, setPopping] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const galleryRef = useRef<HTMLDivElement | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setIsLoading(true);
        const data = await productService.getProductBySlug(slug as string);
        setProduct(data);
        setActiveImageIdx(0);
        setImgFailed(false);
        if (data.variants && data.variants.length > 0) {
          setSelectedVariant(
            data.variants.find((variant) => variant.isActive) ?? data.variants[0]
          );
        }

        productService
          .getAllProducts()
          .then((products) => {
            setRelatedProducts(
              products
                .filter((item) => item.id !== data.id && item.isActive)
                .slice(0, 8)
            );
          })
          .catch(() => {
            setRelatedProducts([]);
          });
      } catch (error) {
        console.error("Product fetch error:", error);
        notify.error("Artwork could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    };

    if (slug) fetchProduct();
  }, [slug]);

  const galleryCount =
    product?.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls.length
      : product?.imageUrl
      ? 1
      : 1;

  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setLightboxOpen(false);
      } else if (e.key === "ArrowRight" && galleryCount > 1) {
        setLightboxZoomed(false);
        setActiveImageIdx((prev) => {
          const next = (prev + 1) % galleryCount;
          const lb = lightboxRef.current;
          if (lb) lb.scrollTo({ left: next * lb.clientWidth, behavior: "smooth" });
          const gal = galleryRef.current;
          if (gal) gal.scrollTo({ left: next * gal.clientWidth, behavior: "smooth" });
          return next;
        });
      } else if (e.key === "ArrowLeft" && galleryCount > 1) {
        setLightboxZoomed(false);
        setActiveImageIdx((prev) => {
          const next = (prev - 1 + galleryCount) % galleryCount;
          const lb = lightboxRef.current;
          if (lb) lb.scrollTo({ left: next * lb.clientWidth, behavior: "smooth" });
          const gal = galleryRef.current;
          if (gal) gal.scrollTo({ left: next * gal.clientWidth, behavior: "smooth" });
          return next;
        });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxOpen, galleryCount]);

  const handleAddToCart = async () => {
    if (!product || !selectedVariant) {
      notify.warning("Please choose an edition first.");
      return;
    }

    try {
      setIsAddingToCart(true);
      await cartService.addToCart({
        productId: product.id,
        variantId: selectedVariant.id,
        quantity: 1,
      });
    } catch (error: unknown) {
      console.error("Add to cart error:", error);
      notify.error(getApiMessage(error, "Could not add this piece to your bag."));
    } finally {
      setIsAddingToCart(false);
    }
  };

  if (isLoading) {
    return <ProductDetailSkeleton />;
  }

  if (!product) {
    return (
      <div className="flex min-h-[65vh] flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <h2 className="text-2xl font-semibold text-foreground">Artwork not found</h2>
        <p className="text-sm text-zinc-400">
          This piece may have been archived or moved to another collection.
        </p>
        <Button onClick={() => router.push("/shop")} variant="outline">
          Back to Catalog
        </Button>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const discount =
    selectedVariant && selectedVariant.price > selectedVariant.salePrice
      ? Math.round(
          ((selectedVariant.price - selectedVariant.salePrice) /
            selectedVariant.price) *
            100
        )
      : 0;
  const isAddToCartDisabled =
    !selectedVariant || selectedVariant.stockQuantity === 0 || isAddingToCart;
  const artist =
    product.attributes.artist || product.attributes.origin || "MaithilHaat Studio";
  const attributeEntries = Object.entries(product.attributes);
  const productHighlights = [
    { label: "Category Type", value: product.type },
    {
      label: "Selected Edition",
      value: selectedVariant
        ? Object.values(selectedVariant.variantAttributes).join(" / ") ||
          selectedVariant.skuCode ||
          "Standard"
        : "Select option",
    },
    {
      label: "Availability",
      value: selectedVariant
        ? `${selectedVariant.stockQuantity} in stock`
        : "Select variant",
    },
    { label: "Artisan / Origin", value: String(artist) },
  ];

  const galleryImages =
    product.imageUrls && product.imageUrls.length > 0
      ? product.imageUrls
      : product.imageUrl
      ? [product.imageUrl]
      : [fallbackImage];
  const safeImageIdx = Math.min(activeImageIdx, galleryImages.length - 1);
  const mainImage = imgFailed ? fallbackImage : galleryImages[safeImageIdx] || fallbackImage;

  const scrollToImage = (idx: number) => {
    setImgFailed(false);
    setActiveImageIdx(idx);
    const el = galleryRef.current;
    if (el) {
      el.scrollTo({ left: idx * el.clientWidth, behavior: "smooth" });
    }
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== activeImageIdx && nextIdx >= 0 && nextIdx < galleryImages.length) {
      setActiveImageIdx(nextIdx);
    }
  };

  const openLightboxAt = (idx: number) => {
    setActiveImageIdx(idx);
    setLightboxZoomed(false);
    setLightboxOpen(true);
    window.requestAnimationFrame(() => {
      const el = lightboxRef.current;
      if (el) {
        el.scrollTo({ left: idx * el.clientWidth, behavior: "instant" as ScrollBehavior });
      }
    });
  };

  const scrollLightboxTo = (idx: number) => {
    setLightboxZoomed(false);
    setActiveImageIdx(idx);
    const lb = lightboxRef.current;
    if (lb) {
      lb.scrollTo({ left: idx * lb.clientWidth, behavior: "smooth" });
    }
    const gal = galleryRef.current;
    if (gal) {
      gal.scrollTo({ left: idx * gal.clientWidth, behavior: "smooth" });
    }
  };

  const handleLightboxScroll = () => {
    const el = lightboxRef.current;
    if (!el || el.clientWidth === 0 || lightboxZoomed) return;
    const nextIdx = Math.round(el.scrollLeft / el.clientWidth);
    if (nextIdx !== activeImageIdx && nextIdx >= 0 && nextIdx < galleryImages.length) {
      setActiveImageIdx(nextIdx);
    }
  };

  const handleToggleWishlist = async () => {
    setPopping(true);
    window.setTimeout(() => setPopping(false), 320);
    await toggleItem({
      productId: product.id,
      productSlug: product.slug,
      productName: product.name,
      imageUrl: mainImage,
      price: selectedVariant?.price,
      salePrice: selectedVariant?.salePrice,
      categoryName: product.type,
    });
  };

  return (
    <main className="min-h-screen bg-background py-5 pb-28 sm:py-8 lg:pb-12">
      <div className="container mx-auto max-w-7xl px-3 sm:px-4">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 sm:mb-6 sm:text-[11px]">
          <Link href="/" className="hover:text-zinc-200">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <Link href="/shop" className="hover:text-zinc-200">
            Catalog
          </Link>
          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate text-indigo-300">{product.name}</span>
        </nav>

        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(360px,0.95fr)] lg:items-start lg:gap-8">
          {/* Left: Gallery */}
          <div className="mh-fade-up space-y-3 sm:space-y-4 lg:sticky lg:top-24">
            <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-2 sm:p-3">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
              <div className="relative aspect-square overflow-hidden rounded-xl bg-zinc-900">
                {!imgLoaded && <div className="mh-skeleton absolute inset-0" />}
                <div
                  ref={galleryRef}
                  onScroll={handleGalleryScroll}
                  className="mh-rail flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain touch-pan-x"
                >
                  {galleryImages.map((imgUrl, idx) => (
                    <div
                      key={`${imgUrl}-${idx}`}
                      onClick={() => openLightboxAt(idx)}
                      className="h-full w-full shrink-0 snap-center cursor-zoom-in"
                    >
                      <img
                        src={imgFailed && idx === safeImageIdx ? fallbackImage : imgUrl}
                        alt={`${product.name} — view ${idx + 1}`}
                        onLoad={() => setImgLoaded(true)}
                        onError={() => {
                          setImgFailed(true);
                          setImgLoaded(true);
                        }}
                        className={`h-full w-full object-cover transition-opacity duration-300 ${
                          imgLoaded ? "opacity-100" : "opacity-0"
                        }`}
                      />
                    </div>
                  ))}
                </div>
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        scrollToImage((safeImageIdx - 1 + galleryImages.length) % galleryImages.length)
                      }
                      aria-label="Previous image"
                      className="mh-press absolute left-2.5 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:bg-black/75 sm:flex"
                    >
                      <ChevronRight className="h-4 w-4 rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => scrollToImage((safeImageIdx + 1) % galleryImages.length)}
                      aria-label="Next image"
                      className="mh-press absolute right-2.5 top-1/2 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:bg-black/75 sm:flex"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                    <div className="absolute bottom-2.5 left-1/2 flex -translate-x-1/2 items-center gap-1.5 rounded-full bg-black/45 px-2.5 py-1 backdrop-blur-md sm:hidden">
                      {galleryImages.map((_, idx) => (
                        <button
                          key={`dot-${idx}`}
                          type="button"
                          onClick={() => scrollToImage(idx)}
                          aria-label={`Go to photo ${idx + 1}`}
                          className={`h-1.5 rounded-full transition-all ${
                            idx === safeImageIdx ? "w-4 bg-white" : "w-1.5 bg-white/45"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="mh-num absolute bottom-2.5 right-2.5 rounded-full bg-black/60 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white backdrop-blur-md">
                      {safeImageIdx + 1} / {galleryImages.length}
                    </span>
                  </>
                )}
              </div>

              {galleryImages.length > 1 && (
                <div className="mh-rail mt-2.5 flex gap-2 overflow-x-auto pb-1">
                  {galleryImages.map((imgUrl, idx) => {
                    const active = idx === safeImageIdx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => scrollToImage(idx)}
                        aria-label={`View photo ${idx + 1}`}
                        className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all sm:h-[72px] sm:w-[72px] ${
                          active
                            ? "border-indigo-500 ring-2 ring-indigo-500/25"
                            : "border-transparent opacity-65 hover:opacity-100"
                        }`}
                      >
                        <img
                          src={imgUrl}
                          alt={`${product.name} thumbnail ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[11px] text-zinc-400 sm:mt-3 sm:text-xs">
                <span className="rounded-md border border-foreground/[0.08] bg-zinc-900/80 px-2.5 py-1">
                  Handcrafted Edition
                </span>
                <span className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-emerald-300">
                  MaithilHaat Verified
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { icon: ShieldCheck, text: "Encrypted Pay" },
                { icon: Truck, text: "Insured Transit" },
                { icon: RotateCcw, text: "Collector Care" },
              ].map((item) => (
                <div
                  key={item.text}
                  className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/55 p-2.5 text-center sm:p-3"
                >
                  <item.icon className="mx-auto h-4 w-4 text-indigo-400" />
                  <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-wider text-zinc-400 sm:text-[10px]">
                    {item.text}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Spec & Buy Box */}
          <div className="mh-surface-elevated mh-fade-up-delay-1 relative overflow-hidden rounded-2xl">
            <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

            <div className="space-y-5 p-4 sm:space-y-6 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">
                  {product.type === "PHYSICAL" ? "Authentic Handmade" : product.type}
                </Badge>
                {selectedVariant &&
                  selectedVariant.stockQuantity > 0 &&
                  selectedVariant.stockQuantity < 5 && (
                    <Badge variant="warning">
                      Only {selectedVariant.stockQuantity} left
                    </Badge>
                  )}
                {selectedVariant && selectedVariant.stockQuantity === 0 && (
                  <Badge variant="destructive">Out of Stock</Badge>
                )}
              </div>

              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl">
                  {product.name}
                </h1>
                <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-zinc-400 sm:mt-3 sm:text-sm">
                  <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-emerald-300">
                    <Star className="h-3.5 w-3.5 fill-emerald-400 text-emerald-400" />
                    4.9
                  </span>
                  <span>
                    Artisan:{" "}
                    <strong className="font-medium text-zinc-200">{String(artist)}</strong>
                  </span>
                </div>
              </div>

              {/* Price Panel */}
              <div className="rounded-xl border border-foreground/[0.08] bg-zinc-950/70 p-4">
                <div className="flex flex-wrap items-baseline gap-3">
                  <span className="mh-num font-mono text-2xl font-semibold text-foreground sm:text-3xl">
                    ₹{selectedVariant?.salePrice.toLocaleString()}
                  </span>
                  {discount > 0 && (
                    <>
                      <span className="mh-num font-mono text-sm text-zinc-500 line-through sm:text-base">
                        ₹{selectedVariant?.price.toLocaleString()}
                      </span>
                      <Badge variant="success">Save {discount}%</Badge>
                    </>
                  )}
                </div>
                <p className="mt-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Inclusive of craft packaging &amp; applicable taxes
                </p>
              </div>

              <p className="text-sm leading-6 text-zinc-300 sm:text-base">
                {product.description}
              </p>

              {/* Variant Selector */}
              <div className="space-y-3 border-y border-foreground/[0.08] py-4 sm:py-5">
                <Label className="font-mono text-xs uppercase tracking-widest text-zinc-400">
                  Choose Edition
                </Label>
                <RadioGroup
                  value={selectedVariant?.id}
                  onValueChange={(val) =>
                    setSelectedVariant(
                      product.variants.find((variant) => variant.id === val) || null
                    )
                  }
                  className="flex flex-wrap gap-2"
                >
                  {product.variants.map((variant) => {
                    const variantLabel =
                      Object.values(variant.variantAttributes).join(" / ") ||
                      variant.skuCode ||
                      "Standard";
                    return (
                      <div key={variant.id} className="flex items-center">
                        <RadioGroupItem
                          value={variant.id}
                          id={variant.id}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={variant.id}
                          className="mh-press cursor-pointer rounded-xl border border-foreground/10 bg-zinc-900/70 px-3.5 py-2.5 text-xs font-medium text-zinc-300 transition-colors hover:border-foreground/25 hover:text-white peer-data-[state=checked]:border-indigo-500 peer-data-[state=checked]:bg-indigo-500/15 peer-data-[state=checked]:text-indigo-200 sm:px-4 sm:text-sm"
                        >
                          {variantLabel}
                        </Label>
                      </div>
                    );
                  })}
                </RadioGroup>
              </div>

              {/* Desktop / Main CTA row */}
              <div className="flex gap-3">
                <Button
                  type="button"
                  size="lg"
                  className="mh-shine h-12 flex-1 rounded-xl text-sm font-semibold"
                  onClick={handleAddToCart}
                  disabled={isAddToCartDisabled}
                >
                  {isAddingToCart ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShoppingBag className="h-4 w-4" />
                  )}
                  {!selectedVariant
                    ? "Select Edition"
                    : selectedVariant.stockQuantity === 0
                    ? "Out of Stock"
                    : isAddingToCart
                    ? "Adding to Bag..."
                    : "Add to Cart"}
                </Button>

                <Button
                  type="button"
                  size="lg"
                  variant="outline"
                  onClick={handleToggleWishlist}
                  aria-label="Save to wishlist"
                  className={`h-12 w-12 shrink-0 rounded-xl p-0 sm:w-auto sm:px-5 ${
                    wishlisted ? "border-rose-500/40 bg-rose-500/15 text-rose-400" : ""
                  } ${popping ? "mh-heart-pop" : ""}`}
                >
                  <Heart className={`h-5 w-5 ${wishlisted ? "fill-rose-400" : ""}`} />
                </Button>
              </div>

              {/* Collapsible Specs */}
              <details
                open
                className="group rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-4"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                  <div>
                    <span className="block text-sm font-semibold text-foreground">
                      Piece Specifications
                    </span>
                    <span className="text-xs text-zinc-500">
                      Craft origin, availability, and edition specs
                    </span>
                  </div>
                  <ChevronDown className="h-4 w-4 text-zinc-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-foreground/[0.06] pt-3">
                  {productHighlights.map((item) => (
                    <div key={item.label} className="min-w-0">
                      <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                        {item.label}
                      </p>
                      <p className="mt-1 truncate text-xs font-medium text-zinc-200 sm:text-sm">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>
                {attributeEntries.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-2.5 border-t border-foreground/[0.06] pt-3">
                    {attributeEntries.map(([key, value]) => (
                      <div
                        key={key}
                        className="min-w-0 rounded-lg border border-foreground/[0.06] bg-zinc-900/70 p-2.5"
                      >
                        <p className="truncate font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                          {key}
                        </p>
                        <p className="mt-0.5 truncate text-xs font-medium text-zinc-200">
                          {String(value)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </details>

              <div className="flex items-start gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/10 p-3.5 text-xs text-indigo-200">
                <Palette className="mt-0.5 h-4 w-4 shrink-0 text-indigo-300" />
                <span>
                  Direct dispatch through MaithilHaat Atelier keeps craft attribution and fair artisan earnings intact.
                </span>
              </div>
            </div>
          </div>
        </section>

        <ProductReviewsSection
          productId={product.id}
          productSlug={product.slug}
          productName={product.name}
        />

        {relatedProducts.length > 0 && (
          <ProductRail
            eyebrow="Curated Pairing"
            title="Similar Atelier Pieces"
            products={relatedProducts}
          />
        )}
      </div>

      {/* Smartphone Sticky Thumb-Zone Buy Bar (sits cleanly above MobileBottomNav) */}
      <div className="fixed inset-x-0 bottom-[calc(58px+env(safe-area-inset-bottom))] z-30 border-t border-foreground/[0.1] bg-background/95 px-3 py-2.5 backdrop-blur-2xl lg:hidden">
        <div className="container mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-[11px] text-zinc-400">{product.name}</p>
            <div className="flex items-baseline gap-2">
              <span className="mh-num font-mono text-base font-semibold text-foreground">
                ₹{selectedVariant?.salePrice.toLocaleString()}
              </span>
              {discount > 0 && (
                <span className="font-mono text-[11px] text-emerald-400">
                  -{discount}%
                </span>
              )}
            </div>
          </div>
          <Button
            type="button"
            className="h-11 shrink-0 rounded-xl px-5 text-xs font-semibold"
            onClick={handleAddToCart}
            disabled={isAddToCartDisabled}
          >
            {isAddingToCart ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShoppingBag className="h-4 w-4" />
            )}
            {selectedVariant?.stockQuantity === 0
              ? "Sold Out"
              : isAddingToCart
              ? "Adding..."
              : "Add to Bag"}
          </Button>
        </div>
      </div>

      {/* Fullscreen Flipkart-style Image Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${product.name} fullscreen gallery`}
          className="fixed inset-0 z-[100] flex flex-col bg-black"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between px-4 py-3 text-white">
            <span className="mh-num rounded-full bg-white/10 px-3 py-1 font-mono text-xs">
              {safeImageIdx + 1} / {galleryImages.length}
            </span>
            <p className="hidden max-w-md truncate text-sm font-medium text-white/85 sm:block">
              {product.name}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setLightboxZoomed((z) => !z)}
                aria-label={lightboxZoomed ? "Zoom out" : "Zoom in"}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                {lightboxZoomed ? <ZoomOut className="h-4 w-4" /> : <ZoomIn className="h-4 w-4" />}
              </button>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close fullscreen view"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Main swipeable stage */}
          <div className="relative flex flex-1 items-center overflow-hidden">
            <div
              ref={lightboxRef}
              onScroll={handleLightboxScroll}
              className={`mh-rail flex h-full w-full snap-x snap-mandatory overscroll-x-contain ${
                lightboxZoomed ? "overflow-auto" : "overflow-x-auto touch-pan-x"
              }`}
            >
              {galleryImages.map((imgUrl, idx) => (
                <div
                  key={`lb-${imgUrl}-${idx}`}
                  onDoubleClick={() => setLightboxZoomed((z) => !z)}
                  className="flex h-full w-full shrink-0 snap-center items-center justify-center p-3 sm:p-8"
                >
                  <img
                    src={imgUrl}
                    alt={`${product.name} fullscreen view ${idx + 1}`}
                    onClick={() => setLightboxZoomed((z) => !z)}
                    className={`max-h-full max-w-full select-none object-contain transition-transform duration-300 ${
                      lightboxZoomed ? "scale-150 cursor-zoom-out sm:scale-[1.8]" : "scale-100 cursor-zoom-in"
                    }`}
                  />
                </div>
              ))}
            </div>

            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    scrollLightboxTo((safeImageIdx - 1 + galleryImages.length) % galleryImages.length)
                  }
                  aria-label="Previous image"
                  className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 sm:flex"
                >
                  <ChevronRight className="h-5 w-5 rotate-180" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollLightboxTo((safeImageIdx + 1) % galleryImages.length)}
                  aria-label="Next image"
                  className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white backdrop-blur-md transition hover:bg-white/20 sm:flex"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom thumbnails */}
          {galleryImages.length > 1 && (
            <div className="mh-rail flex justify-center gap-2 overflow-x-auto px-4 pb-5 pt-2">
              {galleryImages.map((imgUrl, idx) => (
                <button
                  key={`lb-thumb-${idx}`}
                  type="button"
                  onClick={() => scrollLightboxTo(idx)}
                  aria-label={`View photo ${idx + 1}`}
                  className={`h-14 w-14 shrink-0 overflow-hidden rounded-lg border-2 transition-all ${
                    idx === safeImageIdx
                      ? "border-white opacity-100"
                      : "border-transparent opacity-50 hover:opacity-85"
                  }`}
                >
                  <img
                    src={imgUrl}
                    alt={`Thumbnail ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </main>
  );
}

function ProductRail({
  eyebrow,
  title,
  products,
}: {
  eyebrow: string;
  title: string;
  products: ProductResponse[];
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const updateScrollControls = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const maxScrollLeft = scroller.scrollWidth - scroller.clientWidth;
    setCanScrollLeft(scroller.scrollLeft > 8);
    setCanScrollRight(maxScrollLeft - scroller.scrollLeft > 8);
  };

  useEffect(() => {
    updateScrollControls();
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const observer = new ResizeObserver(updateScrollControls);
    observer.observe(scroller);
    window.addEventListener("resize", updateScrollControls);
    scroller.addEventListener("scroll", updateScrollControls, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", updateScrollControls);
      scroller.removeEventListener("scroll", updateScrollControls);
    };
  }, [products.length]);

  const scrollRail = (direction: "left" | "right") => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    scroller.scrollBy({
      left:
        (direction === "right" ? 1 : -1) * Math.max(scroller.clientWidth * 0.66, 280),
      behavior: "smooth",
    });
  };

  return (
    <section className="mt-12 space-y-5 border-t border-foreground/[0.08] pt-8 sm:mt-14 sm:pt-10">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-indigo-400">
            {eyebrow}
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {title}
          </h2>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              View All
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </SheetTrigger>
          <SheetContent className="w-[94vw] overflow-y-auto border-l border-foreground/10 bg-background p-0 text-zinc-100 sm:max-w-none md:w-[720px] lg:w-[860px]">
            <SheetHeader className="border-b border-foreground/[0.08] p-5">
              <p className="font-mono text-[11px] uppercase tracking-widest text-indigo-400">
                {eyebrow}
              </p>
              <SheetTitle className="text-xl text-foreground">{title}</SheetTitle>
            </SheetHeader>
            <div className="grid grid-cols-1 gap-3 p-4 min-[400px]:grid-cols-2 sm:gap-4 sm:p-5 xl:grid-cols-3">
              {products.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </SheetContent>
        </Sheet>
      </div>

      <div className="relative">
        {canScrollLeft && (
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={`Scroll ${title} left`}
            onClick={() => scrollRail("left")}
            className="hidden sm:inline-flex absolute left-0 top-1/2 z-20 -translate-x-2 -translate-y-1/2 rounded-full border-foreground/15 bg-zinc-950/90 backdrop-blur-md"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
        )}

        <div
          ref={scrollerRef}
          className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-4"
        >
          {products.map((item) => (
            <div
              key={item.id}
              className="w-[68vw] max-w-[240px] shrink-0 snap-start sm:w-[270px] sm:max-w-none"
            >
              <ProductCard product={item} />
            </div>
          ))}
        </div>

        {canScrollRight && (
          <Button
            type="button"
            variant="outline"
            size="icon-lg"
            aria-label={`Scroll ${title} right`}
            onClick={() => scrollRail("right")}
            className="hidden sm:inline-flex absolute right-0 top-1/2 z-20 translate-x-2 -translate-y-1/2 rounded-full border-foreground/15 bg-zinc-950/90 backdrop-blur-md"
          >
            <ArrowRight className="h-4 w-4" />
          </Button>
        )}
      </div>
    </section>
  );
}
