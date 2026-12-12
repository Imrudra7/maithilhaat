"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import SidebarFilter from "@/components/shop/SidebarFilter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  ArrowUpDown,
  ChevronRight,
  Gift,
  HandHeart,
  Heart,
  Home,
  Loader2,
  MapPin,
  PackageOpen,
  Palette,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Truck,
  X,
} from "lucide-react";
import { productService } from "@/lib/services/product-service";
import { cartService } from "@/lib/services/cart-service";
import { useWishlist } from "@/context/WishlistContext";
import { notify } from "@/lib/notify";
import { CategoryResponse, ProductResponse } from "@/types/product";

const fallbackImage = "/images/maithil-art-gallery-hero.png";

const categoryLooks = [
  { Icon: Palette, tone: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300" },
  { Icon: Gift, tone: "border-amber-500/30 bg-amber-500/15 text-amber-300" },
  { Icon: Home, tone: "border-sky-500/30 bg-sky-500/15 text-sky-300" },
  { Icon: Sparkles, tone: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300" },
];

const buyingGuides = [
  {
    icon: ShieldCheck,
    title: "Verified Provenance",
    copy: "Every piece lists authentic origin craft, medium & studio details.",
  },
  {
    icon: Truck,
    title: "Protected Dispatch",
    copy: "Cushioned multi-layer packaging for canvases, clay & weaves.",
  },
  {
    icon: HandHeart,
    title: "Direct Artisan Value",
    copy: "Transparent pricing supporting Mithila makers directly.",
  },
];

type SortOption = "newest" | "price-asc" | "price-desc" | "discount";

function flattenCategories(categories: CategoryResponse[]): CategoryResponse[] {
  return categories.flatMap((category) => [
    category,
    ...flattenCategories(category.children ?? []),
  ]);
}

function collectCategoryIds(categories: CategoryResponse[], selectedId: string): string[] {
  for (const category of categories) {
    if (category.id === selectedId) {
      return flattenCategories([category]).map((item) => item.id);
    }
    const childIds = collectCategoryIds(category.children ?? [], selectedId);
    if (childIds.length > 0) return childIds;
  }
  return [];
}

function getLowestPrice(product: ProductResponse) {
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

  return { lowestSalePrice, originalPrice, discount };
}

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

function QuickCommerceProductCard({ product }: { product: ProductResponse }) {
  const { isWishlisted, toggleItem } = useWishlist();
  const [isAdding, setIsAdding] = useState(false);
  const [popping, setPopping] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const wishlisted = isWishlisted(product.id);
  const { lowestSalePrice, originalPrice, discount } = getLowestPrice(product);
  const material = product.attributes?.material ?? product.attributes?.craft ?? product.type;
  const selectedVariant =
    product.variants.find((variant) => variant.isActive && variant.stockQuantity > 0) ??
    product.variants.find((variant) => variant.isActive) ??
    product.variants[0];
  const isOutOfStock = !selectedVariant || selectedVariant.stockQuantity <= 0;
  const imageSrc = imgFailed ? fallbackImage : product.imageUrl || fallbackImage;

  const handleQuickAdd = async () => {
    if (!selectedVariant) {
      notify.warning("Please choose an option first.");
      return;
    }

    if (selectedVariant.stockQuantity <= 0) {
      notify.warning("This piece is out of stock", {
        description: "Open the product page to inspect other editions.",
      });
      return;
    }

    try {
      setIsAdding(true);
      await cartService.addToCart({
        productId: product.id,
        variantId: selectedVariant.id,
        quantity: 1,
      });
    } catch (error) {
      notify.error(getApiMessage(error, "Could not add this piece to your bag."));
    } finally {
      setIsAdding(false);
    }
  };

  const handleToggleWishlist = async () => {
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
    <article className="mh-card-hover group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 backdrop-blur-xl">
      <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-start justify-between gap-1.5 sm:inset-x-2.5 sm:top-2.5">
        {discount > 0 ? (
          <Badge className="border-emerald-500/30 bg-emerald-500/90 px-2 py-0.5 text-[10px] font-semibold text-zinc-950">
            -{discount}%
          </Badge>
        ) : (
          <span />
        )}

        <button
          type="button"
          onClick={handleToggleWishlist}
          aria-label={`Toggle ${product.name} wishlist`}
          className={`pointer-events-auto mh-press flex h-9 w-9 items-center justify-center rounded-xl border backdrop-blur-md transition-colors ${
            wishlisted
              ? "border-rose-500/45 bg-rose-500/20 text-rose-400"
              : "border-foreground/15 bg-zinc-950/75 text-zinc-300 hover:text-foreground"
          } ${popping ? "mh-heart-pop" : ""}`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-400" : ""}`} />
        </button>
      </div>

      <Link href={`/product/${product.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden border-b border-foreground/[0.06] bg-zinc-900">
          {!imgLoaded && <div className="mh-skeleton absolute inset-0" />}
          <img
            src={imageSrc}
            alt={product.name}
            onLoad={() => setImgLoaded(true)}
            onError={() => {
              setImgFailed(true);
              setImgLoaded(true);
            }}
            className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-[1.03] ${
              imgLoaded ? "opacity-100" : "opacity-0"
            }`}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-zinc-950/75 via-transparent to-transparent" />
        </div>
      </Link>

      <div className="flex flex-1 flex-col gap-2.5 p-2.5 sm:gap-3 sm:p-3.5">
        <div className="space-y-1">
          <p className="truncate font-mono text-[9px] uppercase tracking-wider text-indigo-300 sm:text-[10px]">
            {String(material)}
          </p>
          <Link href={`/product/${product.slug}`}>
            <h3 className="line-clamp-2 min-h-[2.25rem] text-xs font-semibold leading-4.5 text-zinc-100 transition-colors group-hover:text-indigo-300 sm:min-h-[2.5rem] sm:text-sm sm:leading-5">
              {product.name}
            </h3>
          </Link>
        </div>

        <div className="mt-auto flex items-end justify-between gap-1.5 pt-1">
          <div className="min-w-0">
            <p className="mh-num truncate font-mono text-sm font-semibold text-foreground sm:text-base">
              ₹{lowestSalePrice.toLocaleString()}
            </p>
            {discount > 0 && (
              <p className="mh-num font-mono text-[10px] text-zinc-500 line-through sm:text-[11px]">
                ₹{originalPrice.toLocaleString()}
              </p>
            )}
          </div>

          <Button
            type="button"
            size="sm"
            variant={isOutOfStock ? "outline" : "default"}
            className="h-8 shrink-0 rounded-lg px-2.5 text-[11px] font-semibold sm:h-9 sm:px-3 sm:text-xs"
            onClick={handleQuickAdd}
            disabled={isAdding || isOutOfStock}
          >
            {isAdding ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <ShoppingBag className="h-3.5 w-3.5" />
            )}
            <span className="hidden min-[380px]:inline">
              {isOutOfStock ? "Sold" : isAdding ? "..." : "Add"}
            </span>
          </Button>
        </div>
      </div>
    </article>
  );
}

function ShopGridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-2.5 min-[345px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/50"
        >
          <Skeleton className="aspect-[4/3] w-full rounded-none border-0" />
          <div className="space-y-2.5 p-3">
            <Skeleton className="h-3 w-16" />
            <Skeleton className="h-4 w-4/5" />
            <div className="flex items-center justify-between pt-2">
              <Skeleton className="h-5 w-14" />
              <Skeleton className="h-8 w-16 rounded-lg" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryId = searchParams.get("categoryId");
  const initialQuery = searchParams.get("q") ?? "";

  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [categoryTree, setCategoryTree] = useState<CategoryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [localSearch, setLocalSearch] = useState(initialQuery);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  useEffect(() => {
    setLocalSearch(initialQuery);
  }, [initialQuery]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setIsLoading(true);
        const [productData, categoryData] = await Promise.all([
          productService.getAllProducts(),
          productService.getCategoryTree(),
        ]);
        setProducts(productData);
        setCategoryTree(categoryData);
      } catch (error) {
        console.error("Products load fail!", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const flatCategories = useMemo(
    () => flattenCategories(categoryTree).filter((category) => category.active),
    [categoryTree]
  );

  const selectedCategory = useMemo(
    () => flatCategories.find((cat) => cat.id === categoryId) ?? null,
    [flatCategories, categoryId]
  );

  const categoryItems = useMemo(() => {
    const activeProducts = products.filter((p) => p.isActive);
    return [
      { id: "", name: "All Artworks", count: activeProducts.length },
      ...flatCategories.map((cat) => {
        const ids = collectCategoryIds(categoryTree, cat.id);
        const count = activeProducts.filter((p) => ids.includes(p.categoryId)).length;
        return { id: cat.id, name: cat.name, count };
      }),
    ];
  }, [products, flatCategories, categoryTree]);

  const visibleProducts = useMemo(() => {
    let list = products.filter((product) => product.isActive);

    if (categoryId) {
      const categoryIds = collectCategoryIds(categoryTree, categoryId);
      if (categoryIds.length > 0) {
        list = list.filter((product) => categoryIds.includes(product.categoryId));
      } else {
        list = list.filter((product) => product.categoryId === categoryId);
      }
    }

    const q = localSearch.trim().toLowerCase();
    if (q) {
      list = list.filter((product) => {
        const attrText = Object.values(product.attributes ?? {})
          .map((v) => String(v ?? ""))
          .join(" ")
          .toLowerCase();
        return (
          product.name.toLowerCase().includes(q) ||
          (product.description ?? "").toLowerCase().includes(q) ||
          attrText.includes(q) ||
          product.type.toLowerCase().includes(q)
        );
      });
    }

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === "price-asc") {
        return getLowestPrice(a).lowestSalePrice - getLowestPrice(b).lowestSalePrice;
      }
      if (sortBy === "price-desc") {
        return getLowestPrice(b).lowestSalePrice - getLowestPrice(a).lowestSalePrice;
      }
      if (sortBy === "discount") {
        return getLowestPrice(b).discount - getLowestPrice(a).discount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return sorted;
  }, [products, categoryId, categoryTree, localSearch, sortBy]);

  const clearFilters = () => {
    setLocalSearch("");
    setSortBy("newest");
    router.push("/shop");
  };

  return (
    <div className="min-h-screen bg-background pb-16">
      <div className="container mx-auto px-3 py-5 sm:px-4 md:py-8">
        {/* Breadcrumb */}
        <nav className="mb-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-zinc-500 sm:mb-5 sm:text-[11px]">
          <Link href="/" className="transition-colors hover:text-zinc-200">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-zinc-200">Catalog</span>
          {selectedCategory && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="truncate text-indigo-300">{selectedCategory.name}</span>
            </>
          )}
        </nav>

        {/* Compact Dark Hero Header */}
        <section className="mh-surface-elevated mh-fade-up relative mb-5 overflow-hidden rounded-2xl p-4 sm:mb-6 sm:p-7">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center lg:gap-6">
            <div className="space-y-3 sm:space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-medium text-indigo-300 sm:text-xs">
                <Sparkles className="h-3.5 w-3.5" />
                Mithila Atelier Catalog
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Handcrafted paintings, textiles &amp; decor.
              </h1>
              <p className="max-w-xl text-xs leading-5 text-zinc-400 sm:text-sm sm:leading-6">
                Filter by craft cluster, search by artist or motif, and add pieces directly to your bag.
              </p>

              {/* Inline Search Bar */}
              <div className="relative max-w-lg">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <Input
                  value={localSearch}
                  onChange={(e) => setLocalSearch(e.target.value)}
                  placeholder="Search by artwork name, material..."
                  className="rounded-xl border-foreground/10 bg-zinc-950/80 pl-10 pr-10"
                />
                {localSearch && (
                  <button
                    type="button"
                    onClick={() => setLocalSearch("")}
                    aria-label="Clear filter"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-foreground"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* KPI Telemetry Box — compact on 320px smartphones */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 text-center sm:p-4">
                <p className="mh-num font-mono text-lg font-semibold text-foreground sm:text-2xl">
                  {isLoading ? "—" : products.length}
                </p>
                <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Catalog
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 text-center sm:p-4">
                <p className="mh-num font-mono text-lg font-semibold text-indigo-300 sm:text-2xl">
                  {isLoading ? "—" : visibleProducts.length}
                </p>
                <p className="mt-0.5 truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Matching
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 text-center sm:p-4">
                <MapPin className="mx-auto h-5 w-5 text-amber-300 sm:h-6 sm:w-6" />
                <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Bihar Origin
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Mobile Category Pill Strip */}
        <div className="sticky top-[88px] z-20 -mx-3 mb-4 flex gap-2 overflow-x-auto border-y border-foreground/[0.06] bg-background/92 px-3 py-2.5 backdrop-blur-xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:hidden">
          {categoryItems.map((category, index) => {
            const look = categoryLooks[index % categoryLooks.length];
            const isActive = category.id === (categoryId ?? "");
            return (
              <Link
                key={`mobile-${category.id || "all"}`}
                href={category.id ? `/shop?categoryId=${category.id}` : "/shop"}
                className={`mh-press inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-indigo-500/45 bg-indigo-500/15 text-indigo-200"
                    : "border-foreground/[0.08] bg-zinc-900/70 text-zinc-300"
                }`}
              >
                <look.Icon className="h-3.5 w-3.5 opacity-80" />
                <span>{category.name}</span>
                <span className="mh-num font-mono text-[10px] text-zinc-500">
                  {category.count}
                </span>
              </Link>
            );
          })}
        </div>

        {/* Main Sidebar + Grid */}
        <div className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-4">
              <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-4 backdrop-blur-xl">
                <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
                  Departments
                </p>
                {isLoading ? (
                  <div className="space-y-2">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-9 w-full rounded-lg" />
                    ))}
                  </div>
                ) : (
                  <div className="space-y-1">
                    {categoryItems.map((category, index) => {
                      const look = categoryLooks[index % categoryLooks.length];
                      const isActive = category.id === (categoryId ?? "");
                      return (
                        <Link
                          key={category.id || "all"}
                          href={category.id ? `/shop?categoryId=${category.id}` : "/shop"}
                          className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                            isActive
                              ? "border-indigo-500/35 bg-indigo-500/15 text-indigo-200"
                              : "border-transparent text-zinc-400 hover:border-foreground/[0.08] hover:bg-zinc-900 hover:text-zinc-100"
                          }`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${look.tone}`}
                            >
                              <look.Icon className="h-3 w-3" />
                            </span>
                            <span className="truncate">{category.name}</span>
                          </span>
                          <span className="mh-num font-mono text-xs text-zinc-500">
                            {category.count}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="space-y-3 rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
                  Collector Notes
                </p>
                {buyingGuides.map((guide) => (
                  <div
                    key={guide.title}
                    className="rounded-xl border border-foreground/[0.06] bg-zinc-950/60 p-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                      <guide.icon className="h-3.5 w-3.5 text-indigo-400" />
                      {guide.title}
                    </div>
                    <p className="mt-1 text-[11px] leading-5 text-zinc-500">{guide.copy}</p>
                  </div>
                ))}
              </div>
            </div>
          </aside>

          {/* Product Grid Area */}
          <div className="min-w-0 rounded-2xl border border-foreground/[0.08] bg-zinc-900/40 p-3 sm:p-5">
            {/* Toolbar */}
            <div className="mb-4 flex flex-col gap-3 border-b border-foreground/[0.08] pb-4 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-semibold text-foreground sm:text-xl">
                  {selectedCategory?.name ?? "All Artworks"}{" "}
                  <span className="mh-num ml-1.5 font-mono text-xs font-normal text-zinc-500 sm:text-sm">
                    ({isLoading ? "..." : visibleProducts.length})
                  </span>
                </h2>
                {localSearch && (
                  <p className="mt-0.5 text-xs text-zinc-400">
                    Filtered by &ldquo;<span className="text-indigo-300">{localSearch}</span>&rdquo;
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-foreground/10 bg-zinc-900 px-2.5 text-xs text-zinc-300">
                  <ArrowUpDown className="h-3.5 w-3.5 text-zinc-500" />
                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="cursor-pointer bg-transparent text-xs font-medium text-zinc-200 outline-none"
                  >
                    <option value="newest" className="bg-zinc-900">
                      Newest First
                    </option>
                    <option value="price-asc" className="bg-zinc-900">
                      Price: Low to High
                    </option>
                    <option value="price-desc" className="bg-zinc-900">
                      Price: High to Low
                    </option>
                    <option value="discount" className="bg-zinc-900">
                      Highest Discount
                    </option>
                  </select>
                </div>

                {(categoryId || localSearch) && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Reset
                  </Button>
                )}

                <Sheet>
                  <SheetTrigger asChild>
                    <Button variant="outline" size="sm" className="h-9 lg:hidden">
                      <SlidersHorizontal className="h-3.5 w-3.5" />
                      Filters
                    </Button>
                  </SheetTrigger>
                  <SheetContent
                    side="left"
                    className="w-[86vw] max-w-xs border-r border-foreground/10 bg-background p-5 text-zinc-100"
                  >
                    <SheetHeader className="mb-4 text-left">
                      <SheetTitle className="text-foreground">Shop Filters</SheetTitle>
                    </SheetHeader>
                    <SidebarFilter />
                  </SheetContent>
                </Sheet>
              </div>
            </div>

            {isLoading ? (
              <ShopGridSkeleton />
            ) : visibleProducts.length === 0 ? (
              <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-foreground/10 bg-zinc-950/60 px-6 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
                  <PackageOpen className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-base font-semibold text-foreground">
                    No matching artworks found
                  </p>
                  <p className="mt-1 text-sm text-zinc-400">
                    Try clearing your category filter or search query.
                  </p>
                </div>
                <Button onClick={clearFilters} variant="outline" size="sm">
                  View all artworks
                </Button>
              </div>
            ) : (
              <div className="mh-fade-in grid grid-cols-1 gap-2.5 min-[345px]:grid-cols-2 sm:gap-4 xl:grid-cols-3">
                {visibleProducts.map((product) => (
                  <QuickCommerceProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-3 py-8 sm:px-4">
          <ShopGridSkeleton />
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
