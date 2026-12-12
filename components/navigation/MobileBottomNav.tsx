"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, Home, Package, ShoppingBag } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { cartService } from "@/lib/services/cart-service";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const [cartCount, setCartCount] = useState(0);

  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      setCartCount(cartService.getGuestCartCount());
      return;
    }

    let active = true;
    const load = () =>
      cartService
        .getCart()
        .then((cart) => {
          if (!active) return;
          const distinct = new Set((cart?.items ?? []).map((i) => i.productId)).size;
          setCartCount(distinct);
        })
        .catch(() => {
          if (active) setCartCount(0);
        });
    load();
    window.addEventListener("focus", load);
    window.addEventListener("maithilhaat:cart-refresh", load);

    return () => {
      active = false;
      window.removeEventListener("focus", load);
      window.removeEventListener("maithilhaat:cart-refresh", load);
    };
  }, [authLoading, isLoggedIn, pathname]);

  useEffect(() => {
    const onCartUpdate = (event: Event) => {
      const detail = (event as CustomEvent<{ count?: number }>).detail;
      if (typeof detail?.count === "number") {
        setCartCount(detail.count);
      }
    };
    window.addEventListener("maithilhaat:cart-updated", onCartUpdate);
    return () => window.removeEventListener("maithilhaat:cart-updated", onCartUpdate);
  }, []);

  // Hide bottom nav during focused auth & checkout/payment screens so CTAs have full room
  const hiddenRoutes = ["/login", "/register", "/checkout", "/payment"];
  if (hiddenRoutes.some((route) => pathname.startsWith(route))) {
    return null;
  }

  const tabs = [
    { href: "/", label: "Home", Icon: Home, active: pathname === "/" },
    { href: "/shop", label: "Explore", Icon: Compass, active: pathname.startsWith("/shop") || pathname.startsWith("/product") },
    { href: "/wishlist", label: "Saved", Icon: Heart, active: pathname.startsWith("/wishlist"), badge: wishlistCount },
    { href: "/cart", label: "Bag", Icon: ShoppingBag, active: pathname.startsWith("/cart"), badge: cartCount },
    { href: "/orders", label: "Orders", Icon: Package, active: pathname.startsWith("/orders") },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-foreground/[0.08] bg-background/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-2xl lg:hidden"
    >
      <div className="grid h-[58px] grid-cols-5 items-stretch">
        {tabs.map((tab) => (
          <Link
            key={tab.href}
            href={tab.href}
            className={`relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition-colors ${
              tab.active ? "text-foreground" : "text-zinc-500 active:text-zinc-200"
            }`}
          >
            {tab.active && (
              <span className="absolute top-0 h-[2px] w-7 rounded-b-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.85)]" />
            )}
            <span className="relative">
              <tab.Icon
                className={`h-[18px] w-[18px] transition-transform duration-150 ${
                  tab.active ? "scale-105 text-indigo-400" : ""
                }`}
              />
              {typeof tab.badge === "number" && tab.badge > 0 && (
                <span className="mh-num mh-badge-pop absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-indigo-500 px-1 font-mono text-[9px] font-bold text-white shadow">
                  {tab.badge > 9 ? "9+" : tab.badge}
                </span>
              )}
            </span>
            <span className="truncate">{tab.label}</span>
          </Link>
        ))}
      </div>
    </nav>
  );
}
