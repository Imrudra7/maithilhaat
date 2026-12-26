"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronRight,
  Gift,
  Loader2,
  LockKeyhole,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Trash2,
  Truck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { cartService } from "@/lib/services/cart-service";
import { CartItemResponse, CartResponse } from "@/types/cart";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";

const fallbackImage = "/images/maithil-art-gallery-hero.png";

const trustNotes = [
  {
    icon: ShieldCheck,
    title: "Curated Authenticity",
    copy: "Every artwork is sourced directly from verified Mithila craft clusters.",
  },
  {
    icon: Truck,
    title: "Insured Craft Transit",
    copy: "Shock-proof protective wrapping across canvases, textiles & jars.",
  },
];

function formatAmount(value: string | number | undefined) {
  const num = Number(value ?? 0);
  return `₹${(Number.isFinite(num) ? num : 0).toLocaleString()}`;
}

function getCartItemHref(item: CartItemResponse) {
  const slug = item.productSlug || item.slug;
  return slug ? `/product/${slug}` : "/shop";
}

function resolveCartImage(imageUrl: string | Blob | undefined) {
  if (typeof imageUrl === "string" && imageUrl.trim().length > 0) {
    return imageUrl;
  }
  return fallbackImage;
}

function CartSkeleton() {
  return (
    <main className="min-h-screen bg-background py-8 md:py-10">
      <div className="container mx-auto max-w-6xl px-4">
        <Skeleton className="mb-6 h-36 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="flex gap-4 rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-4"
              >
                <Skeleton className="h-24 w-24 shrink-0 rounded-xl sm:h-28 sm:w-28" />
                <div className="flex flex-1 flex-col justify-between py-1">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-3/5" />
                    <Skeleton className="h-3.5 w-1/3" />
                  </div>
                  <div className="flex items-center justify-between pt-3">
                    <Skeleton className="h-9 w-28 rounded-xl" />
                    <Skeleton className="h-6 w-20" />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-[420px] w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
}

export default function CartPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [pendingItemIds, setPendingItemIds] = useState<Record<string, boolean>>({});
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    let active = true;
    const fetchCart = async () => {
      try {
        const data = await cartService.getCart();
        if (active) setCart(data);
      } catch (error) {
        console.error("Failed to fetch cart:", error);
        if (active) notify.error("Could not load your cart");
      } finally {
        if (active) setInitialLoading(false);
      }
    };

    fetchCart();
    window.addEventListener("maithilhaat:cart-refresh", fetchCart);
    return () => {
      active = false;
      window.removeEventListener("maithilhaat:cart-refresh", fetchCart);
    };
  }, [authLoading, isLoggedIn]);

  const setItemPending = (cartItemId: string, pending: boolean) => {
    setPendingItemIds((prev) => ({ ...prev, [cartItemId]: pending }));
  };

  const removeItem = async (cartItemId: string) => {
    if (pendingItemIds[cartItemId]) return;
    setItemPending(cartItemId, true);
    try {
      const updated = await cartService.deleteItem({ cartItemId });
      setCart(updated);
    } catch (error: unknown) {
      console.error("Remove item failed:", error);
      const apiMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not remove item from cart";
      notify.error("Could not remove item from cart", { description: apiMsg });
    } finally {
      setItemPending(cartItemId, false);
    }
  };

  const updateQuantity = async (cartItemId: string, delta: number) => {
    if (pendingItemIds[cartItemId] || !cart) return;

    const currentItem = cart.items.find((item) => item.cartItemId === cartItemId);
    if (!currentItem) return;

    if (delta < 0 && currentItem.quantity <= 1) {
      await removeItem(cartItemId);
      return;
    }

    setItemPending(cartItemId, true);
    try {
      const updated = await cartService.updateCart({
        cartItemId,
        quantity: 1,
        method: delta > 0 ? "CART_INCREASE_ITEM" : "CART_DECREASE_ITEM",
      });
      setCart(updated);
    } catch (error: unknown) {
      console.error("Quantity update failed:", error);
      const apiMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not update quantity";
      notify.error("Could not update quantity", { description: apiMsg });
    } finally {
      setItemPending(cartItemId, false);
    }
  };

  const handleClearCart = async () => {
    if (isClearing) return;
    setIsClearing(true);
    try {
      const updated = await cartService.clearCart();
      setCart(updated);
    } catch (error) {
      console.error("Clear cart failed:", error);
      notify.error("Could not clear cart");
    } finally {
      setIsClearing(false);
    }
  };

  if (authLoading || initialLoading) {
    return <CartSkeleton />;
  }

  const items = cart?.items ?? [];
  const subtotal = Number(cart?.itemTotalAmount ?? 0);
  const discountedSubtotal = Number(cart?.discountedItemTotalAmount ?? 0);
  const totalSavings = Math.max(0, subtotal - discountedSubtotal);
  const handlingFee = Number(cart?.handlingFee ?? 0);
  const deliveryFee = Number(cart?.deliveryPartnerFee ?? 0);
  const platformFee = Number(cart?.platformFee ?? 0);
  const totalAmount = Number(cart?.toPay ?? 0);

  return (
    <main className="min-h-screen bg-background py-5 pb-28 sm:py-10 lg:pb-12">
      <div className="container mx-auto max-w-6xl space-y-5 px-3 sm:space-y-6 sm:px-4">
        {/* Header Banner */}
        <section className="mh-surface-elevated relative overflow-hidden rounded-2xl p-5 sm:p-7">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Collector Bag
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Review your selections
              </h1>
              <p className="mt-1.5 text-sm text-zinc-400">
                Instant live updates—adjust quantities without page reloads before proceeding to checkout.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-foreground/[0.08] bg-zinc-900/70 px-4 py-2.5 text-right">
                <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Pieces
                </p>
                <p className="mh-num font-mono text-lg font-semibold text-foreground">
                  {items.length}
                </p>
              </div>
              {items.length > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleClearCart}
                  disabled={isClearing}
                  className="border-red-500/25 text-red-400 hover:bg-red-500/10 hover:text-red-300"
                >
                  {isClearing ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Trash2 className="h-3.5 w-3.5" />
                  )}
                  Clear Bag
                </Button>
              )}
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          {/* Left: Cart Items List */}
          <section className="space-y-3">
            {items.map((item) => {
              const isBusy = Boolean(pendingItemIds[item.cartItemId]);
              const itemHref = getCartItemHref(item);
              const unitPrice = Number(item.unitPrice ?? 0);
              const discountedPrice = Number(item.discountedPrice ?? unitPrice);
              const lineTotal = Number(item.value ?? discountedPrice * item.quantity);
              const lineOriginal = unitPrice * item.quantity;
              const lineSaving = Math.max(0, lineOriginal - lineTotal);

              return (
                <article
                  key={item.cartItemId}
                  className={`mh-card-hover relative overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-4 backdrop-blur-xl transition-opacity duration-200 ${
                    isBusy ? "opacity-75" : "opacity-100"
                  }`}
                >
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <Link
                      href={itemHref}
                      className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-foreground/10 bg-zinc-900 sm:h-28 sm:w-28"
                    >
                      <img
                        src={resolveCartImage(item.imageUrl)}
                        alt={item.productName ?? "Artwork"}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).src = fallbackImage;
                        }}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex min-w-0 flex-1 flex-col justify-between gap-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={itemHref}
                            className="block truncate text-base font-semibold text-foreground transition-colors hover:text-indigo-300"
                          >
                            {item.productName || "Handmade Artwork"}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                            {item.variantLabel && (
                              <span className="rounded-md border border-foreground/10 bg-zinc-800/80 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
                                {item.variantLabel}
                              </span>
                            )}
                            {item.packSize && (
                              <span className="font-mono text-[11px] text-zinc-500">
                                {item.packSize} {item.uom}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.cartItemId)}
                          disabled={isBusy}
                          aria-label={`Remove ${item.productName ?? "item"}`}
                          className="mh-press flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-foreground/[0.08] bg-zinc-950/70 text-zinc-400 transition-colors hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        >
                          {isBusy ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      <div className="flex flex-wrap items-end justify-between gap-3 pt-1">
                        {/* Stepper with fixed widths — ZERO horizontal shift */}
                        <div className="inline-flex items-center gap-1 rounded-xl border border-foreground/10 bg-zinc-950/80 p-1">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, -1)}
                            disabled={isBusy}
                            aria-label={`Decrease ${item.productName ?? "product"}`}
                            className="mh-press flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-zinc-200 transition-colors hover:bg-indigo-500 hover:text-white disabled:opacity-45"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>

                          <span className="mh-num flex h-8 w-9 items-center justify-center font-mono text-sm font-semibold text-foreground">
                            {isBusy ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin text-indigo-400" />
                            ) : (
                              item.quantity
                            )}
                          </span>

                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartItemId, 1)}
                            disabled={isBusy}
                            aria-label={`Increase ${item.productName ?? "product"}`}
                            className="mh-press flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-zinc-200 transition-colors hover:bg-indigo-500 hover:text-white disabled:opacity-45"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <div className="flex items-baseline gap-2.5 text-right">
                          {lineSaving > 0 && (
                            <span className="mh-num rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-emerald-300">
                              Saved {formatAmount(lineSaving)}
                            </span>
                          )}
                          <div>
                            <p className="mh-num font-mono text-lg font-semibold text-foreground">
                              {formatAmount(lineTotal)}
                            </p>
                            {unitPrice > discountedPrice && (
                              <p className="mh-num font-mono text-xs text-zinc-500 line-through">
                                {formatAmount(lineOriginal)}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}

            {items.length === 0 && (
              <section className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-foreground/12 bg-zinc-900/40 px-6 py-12 text-center">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
                  <ShoppingBag className="h-6 w-6" />
                </div>
                <h2 className="mt-5 text-2xl font-semibold text-foreground">
                  Your bag is currently empty
                </h2>
                <p className="mt-2 max-w-md text-sm text-zinc-400">
                  Explore Madhubani paintings, Maithili weaves, and regional delicacies to start building your order.
                </p>
                <Button asChild size="lg" className="mt-6 rounded-xl">
                  <Link href="/shop">
                    Explore Catalog
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              </section>
            )}
          </section>

          {/* Right: Summary Rail */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <Card className="mh-surface-elevated relative overflow-hidden p-5 sm:p-6">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

              <div className="mb-5 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-400">
                    Order Summary
                  </p>
                  <h2 className="mt-1 text-xl font-semibold text-foreground">
                    Breakdown
                  </h2>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-foreground/10 bg-zinc-900 text-indigo-300">
                  <PackageCheck className="h-5 w-5" />
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Item Subtotal</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Collector Savings</span>
                  <span className="mh-num font-mono">- {formatAmount(totalSavings)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Handling Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(handlingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(deliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Platform Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(platformFee)}
                  </span>
                </div>

                <Separator className="my-2 bg-foreground/[0.08]" />

                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-base font-semibold text-foreground">
                    Total Payable
                  </span>
                  <span className="mh-num font-mono text-2xl font-semibold text-foreground">
                    {formatAmount(totalAmount)}
                  </span>
                </div>
              </div>

              {items.length > 0 ? (
                <Button asChild size="lg" className="mt-6 h-12 w-full rounded-xl">
                  <Link href={isLoggedIn ? "/checkout" : "/login?reason=checkout&redirect=/checkout"}>
                    {isLoggedIn ? "Proceed to Checkout" : "Login to Checkout"}
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                </Button>
              ) : (
                <Button disabled size="lg" className="mt-6 h-12 w-full rounded-xl">
                  Add items to checkout
                </Button>
              )}
            </Card>

            <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-4 space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-semibold text-foreground">
                <Gift className="h-4 w-4 text-indigo-400" />
                Atelier Care Guarantee
              </div>
              {trustNotes.map((note) => (
                <div
                  key={note.title}
                  className="flex items-start gap-3 rounded-xl border border-foreground/[0.06] bg-zinc-950/60 p-3"
                >
                  <note.icon className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                  <div>
                    <p className="text-xs font-semibold text-zinc-200">{note.title}</p>
                    <p className="mt-0.5 text-[11px] leading-4 text-zinc-500">
                      {note.copy}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-foreground/[0.08] bg-zinc-900/45 p-4 text-xs leading-5 text-zinc-400">
              <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <span>
                End-to-end encrypted checkout with verified UPI, Razorpay cards, and Cash on Delivery.
              </span>
            </div>
          </aside>
        </div>
      </div>

      {/* Smartphone Sticky Checkout Dock */}
      {items.length > 0 && (
        <div className="fixed inset-x-0 bottom-[calc(58px+env(safe-area-inset-bottom))] z-30 border-t border-foreground/[0.1] bg-background/95 px-3 py-2.5 backdrop-blur-2xl lg:hidden">
          <div className="container mx-auto flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                Total ({items.length} {items.length === 1 ? "item" : "items"})
              </p>
              <p className="mh-num font-mono text-lg font-semibold text-foreground">
                {formatAmount(totalAmount)}
              </p>
            </div>
            <Button asChild className="mh-shine h-11 shrink-0 rounded-xl px-5 text-xs font-semibold">
              <Link href="/checkout">
                Checkout Now
                <ChevronRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      )}
    </main>
  );
}
