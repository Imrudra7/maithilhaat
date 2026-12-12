"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingBag,
  Search,
  User,
  Menu,
  LogOut,
  Heart,
  Package,
  Store,
  Sparkles,
  X,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";
import { useWishlist } from "@/context/WishlistContext";
import { cartService } from "@/lib/services/cart-service";

const navItems = [
  { href: "/shop", label: "Explore Haat" },
  { href: "/orders", label: "Orders" },
  { href: "/wishlist", label: "Wishlist" },
];

export default function Navbar() {
  const { user, isLoggedIn, isLoading: authLoading, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();
  const pathname = usePathname();
  const router = useRouter();

  const [cartCount, setCartCount] = useState(0);
  const [cartReady, setCartReady] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;

    const loadCartCount = async () => {
      if (authLoading) return;

      if (!isLoggedIn) {
        if (active) {
          setCartCount(cartService.getGuestCartCount());
          setCartReady(true);
        }
        return;
      }

      try {
        const cart = await cartService.getCart();
        if (!active) return;
        const distinctProducts = new Set(
          (cart?.items ?? []).map((item) => item.productId)
        ).size;
        setCartCount(distinctProducts);
      } catch {
        if (active) setCartCount(0);
      } finally {
        if (active) setCartReady(true);
      }
    };

    loadCartCount();

    const onFocus = () => loadCartCount();
    const onVisible = () => {
      if (document.visibilityState === "visible") loadCartCount();
    };
    const onRefresh = () => loadCartCount();
    window.addEventListener("focus", onFocus);
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("maithilhaat:cart-refresh", onRefresh);

    return () => {
      active = false;
      window.removeEventListener("focus", onFocus);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("maithilhaat:cart-refresh", onRefresh);
    };
  }, [authLoading, isLoggedIn, pathname]);

  useEffect(() => {
    const handleCartUpdated = (event: Event) => {
      const detail = (
        event as CustomEvent<{ action?: string; count?: number }>
      ).detail;

      if (typeof detail?.count === "number") {
        setCartCount(detail.count);
        setCartReady(true);
      }
    };

    window.addEventListener("maithilhaat:cart-updated", handleCartUpdated);
    return () => {
      window.removeEventListener("maithilhaat:cart-updated", handleCartUpdated);
    };
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      window.setTimeout(() => mobileSearchRef.current?.focus(), 60);
    }
  }, [mobileSearchOpen]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setMobileMenuOpen(false);
    setMobileSearchOpen(false);
    if (trimmed) {
      router.push(`/shop?q=${encodeURIComponent(trimmed)}`);
    } else {
      router.push("/shop");
    }
  };

  const userInitial = user?.fullName?.charAt(0)?.toUpperCase() || "M";

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/[0.08] bg-[#09090b]/85 backdrop-blur-xl">
      {/* Slim announcement telemetry bar */}
      <div className="border-b border-white/[0.05] bg-zinc-950/90 px-3 py-1.5 text-[11px] text-zinc-400">
        <div className="container mx-auto flex items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2">
            <span className="inline-flex h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
            <span className="truncate font-medium">
              Direct from Darbhanga &amp; Madhubani Artisans
            </span>
          </div>
          <div className="hidden items-center gap-4 font-mono text-[10px] uppercase tracking-wider text-zinc-500 sm:flex">
            <span>Free Shipping Above ₹999</span>
            <span className="text-zinc-700">•</span>
            <span>Secure UPI &amp; Razorpay</span>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="container mx-auto flex h-14 items-center justify-between gap-2 px-3 sm:h-16 sm:gap-3 sm:px-4 lg:gap-6">
        {/* Brand + Mobile Drawer */}
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2.5">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open navigation menu"
                className="lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="w-[86vw] max-w-xs border-r border-white/10 bg-[#09090b] p-0 text-zinc-100"
            >
              <SheetHeader className="border-b border-white/[0.08] px-5 py-4 text-left">
                <SheetTitle className="flex items-center gap-2.5 text-base font-semibold text-white">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/15 font-mono text-xs font-bold text-indigo-300">
                    MH
                  </span>
                  MaithilHaat
                </SheetTitle>
              </SheetHeader>

              <div className="space-y-5 p-4">
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Mithila art, sikki..."
                    className="pl-9 pr-8"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </form>

                <nav className="space-y-1">
                  <Link
                    href="/"
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      pathname === "/"
                        ? "bg-indigo-500/15 text-indigo-300"
                        : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                    }`}
                  >
                    <span>Home</span>
                    <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                  </Link>
                  {navItems.map((item) => {
                    const active = pathname.startsWith(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                          active
                            ? "bg-indigo-500/15 text-indigo-300"
                            : "text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                        }`}
                      >
                        <span>{item.label}</span>
                        <ArrowRight className="h-3.5 w-3.5 opacity-50" />
                      </Link>
                    );
                  })}
                  <Link
                    href="/cart"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white"
                  >
                    <span>Cart</span>
                    <span className="mh-num rounded-full border border-white/10 bg-zinc-900 px-2 py-0.5 font-mono text-xs text-zinc-300">
                      {cartCount}
                    </span>
                  </Link>
                </nav>

                <div className="border-t border-white/[0.08] pt-4">
                  {isLoggedIn ? (
                    <div className="space-y-2">
                      <Link
                        href="/profile"
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 rounded-lg border border-white/[0.08] bg-zinc-900/70 px-3 py-2.5"
                      >
                        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500/20 text-xs font-bold text-indigo-300">
                          {userInitial}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {user?.fullName || "Collector"}
                          </p>
                          <p className="truncate text-xs text-zinc-400">
                            {user?.email}
                          </p>
                        </div>
                      </Link>
                      <Button
                        variant="destructive"
                        className="w-full justify-start"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          logout();
                        }}
                      >
                        <LogOut className="h-4 w-4" />
                        Sign out
                      </Button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <Button asChild variant="outline" onClick={() => setMobileMenuOpen(false)}>
                        <Link href="/login">Sign in</Link>
                      </Button>
                      <Button asChild onClick={() => setMobileMenuOpen(false)}>
                        <Link href="/register">Register</Link>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 rounded-lg py-1 pr-1 outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/50"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold tracking-tight text-white shadow-[0_0_20px_-4px_rgba(99,102,241,0.65)] transition-transform duration-150 group-hover:scale-105">
              MH
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-semibold tracking-tight text-white sm:text-[15px]">
                Maithil<span className="text-indigo-400">Haat</span>
              </span>
              <span className="hidden text-[10px] font-medium tracking-wider text-zinc-500 sm:inline">
                MITHILA ATELIER
              </span>
            </div>
          </Link>
        </div>

        {/* Desktop Nav Links */}
        <nav className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const active = pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-white/[0.08] text-white"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Search Input (Desktop) */}
        <form
          onSubmit={handleSearchSubmit}
          className="relative hidden max-w-sm flex-1 md:block"
        >
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search artworks, sikki, thekua..."
            className="h-9 rounded-lg border-white/[0.09] bg-zinc-900/70 pl-9 pr-14 text-xs text-zinc-100 placeholder:text-zinc-500"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-zinc-400 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-white/10 bg-zinc-800/90 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
              Enter
            </kbd>
          )}
        </form>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* 1-tap Mobile Search Trigger */}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Toggle search bar"
            className="md:hidden"
          >
            {mobileSearchOpen ? (
              <X className="h-4 w-4 text-zinc-200" />
            ) : (
              <Search className="h-4 w-4 text-zinc-300" />
            )}
          </Button>

          {/* Wishlist shortcut */}
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative hidden sm:inline-flex"
            aria-label={`Wishlist (${wishlistCount} saved)`}
          >
            <Link href="/wishlist">
              <Heart className="h-4 w-4" />
              {wishlistCount > 0 && (
                <span className="mh-num mh-badge-pop absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-bold text-white">
                  {wishlistCount > 9 ? "9+" : wishlistCount}
                </span>
              )}
            </Link>
          </Button>

          {/* Auth Slot (Fixed width during loading to prevent header shift) */}
          {authLoading ? (
            <div className="flex h-9 w-[86px] items-center justify-end sm:w-[108px]">
              <Skeleton className="h-9 w-full rounded-lg" />
            </div>
          ) : isLoggedIn ? (
            <DropdownMenu modal={false}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="h-9 gap-2 rounded-lg border-white/10 bg-zinc-900/75 px-2.5 text-xs font-medium text-zinc-200 hover:bg-zinc-800/80"
                >
                  <span className="flex h-5 w-5 items-center justify-center rounded-md bg-indigo-500/20 font-mono text-[11px] font-semibold text-indigo-300">
                    {userInitial}
                  </span>
                  <span className="hidden max-w-[92px] truncate sm:inline">
                    {user?.fullName?.split(" ")[0] || "Account"}
                  </span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-60 rounded-xl border border-white/10 bg-[#111116] p-1.5 text-zinc-200 shadow-2xl"
              >
                <DropdownMenuLabel className="px-2.5 py-2">
                  <p className="truncate text-sm font-semibold text-white">
                    {user?.fullName || "Collector"}
                  </p>
                  <p className="truncate font-mono text-[11px] text-zinc-400">
                    {user?.email}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/[0.08]" />
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-white/[0.06] focus:text-white">
                  <Link href="/profile" className="flex items-center gap-2.5">
                    <User className="h-3.5 w-3.5 text-zinc-400" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-white/[0.06] focus:text-white">
                  <Link href="/orders" className="flex items-center gap-2.5">
                    <Package className="h-3.5 w-3.5 text-zinc-400" />
                    Order History
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-white/[0.06] focus:text-white">
                  <Link href="/wishlist" className="flex items-center gap-2.5">
                    <Heart className="h-3.5 w-3.5 text-rose-400" />
                    Saved Wishlist ({wishlistCount})
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-white/[0.06] focus:text-white">
                  <Link href="/dashboard/orders" className="flex items-center gap-2.5">
                    <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
                    Order Console
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium focus:bg-white/[0.06] focus:text-white">
                  <Link href="/shop" className="flex items-center gap-2.5">
                    <Store className="h-3.5 w-3.5 text-zinc-400" />
                    Explore Catalog
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/[0.08]" />
                <DropdownMenuItem
                  onClick={logout}
                  className="cursor-pointer rounded-lg px-2.5 py-2 text-xs font-medium text-red-400 focus:bg-red-500/10 focus:text-red-300"
                >
                  <LogOut className="mr-2.5 h-3.5 w-3.5" />
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button
              asChild
              variant="outline"
              className="h-9 rounded-lg border-white/12 bg-zinc-900/80 px-3 text-xs font-medium text-white hover:bg-zinc-800 sm:px-3.5"
            >
              <Link href="/login">Sign in</Link>
            </Button>
          )}

          {/* Cart Button */}
          <Button
            asChild
            className="h-9 gap-1.5 rounded-lg bg-indigo-500 px-2.5 text-xs font-semibold text-white hover:bg-indigo-400 sm:gap-2 sm:px-3"
          >
            <Link href="/cart" aria-label={`Shopping cart (${cartCount} items)`}>
              <ShoppingBag className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Cart</span>
              <span
                key={cartCount}
                className={`mh-num mh-badge-pop inline-flex h-5 min-w-[20px] items-center justify-center rounded-md px-1 font-mono text-[11px] font-semibold transition-colors ${
                  !cartReady
                    ? "bg-white/15 text-transparent"
                    : cartCount > 0
                    ? "bg-white text-zinc-950"
                    : "bg-white/15 text-white/90"
                }`}
              >
                {cartCount}
              </span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Expandable Inline Mobile Search Bar */}
      {mobileSearchOpen && (
        <div className="mh-fade-in border-t border-white/[0.06] bg-zinc-950/95 px-3 py-2.5 md:hidden">
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <Input
                ref={mobileSearchRef}
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search paintings, sikki, thekua..."
                className="pl-9 pr-9"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear mobile search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button type="submit" size="sm" className="h-11 shrink-0 px-4">
              Search
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
