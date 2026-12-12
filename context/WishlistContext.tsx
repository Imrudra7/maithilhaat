"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";
import {
  WishlistItemResponse,
  wishlistService,
  WishlistToggleRequest,
} from "@/lib/services/wishlist-service";

const GUEST_STORAGE_KEY = "maithilhaat:guest-wishlist:v1";

interface WishlistContextType {
  items: WishlistItemResponse[];
  isLoading: boolean;
  count: number;
  isWishlisted: (productId: string) => boolean;
  toggleItem: (item: WishlistToggleRequest) => Promise<boolean>;
  removeItem: (productId: string) => Promise<void>;
  clearAll: () => Promise<void>;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

function readGuestWishlist(): WishlistItemResponse[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeGuestWishlist(items: WishlistItemResponse[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const [items, setItems] = useState<WishlistItemResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const syncedGuestRef = useRef(false);

  useEffect(() => {
    if (authLoading) return;

    let active = true;

    const loadWishlist = async () => {
      setIsLoading(true);

      if (!isLoggedIn) {
        syncedGuestRef.current = false;
        if (active) {
          setItems(readGuestWishlist());
          setIsLoading(false);
        }
        return;
      }

      try {
        let serverItems = await wishlistService.getWishlist();

        // Merge guest-saved items after login once
        const guestItems = readGuestWishlist();
        if (guestItems.length > 0 && !syncedGuestRef.current) {
          syncedGuestRef.current = true;
          const existingIds = new Set(serverItems.map((i) => i.productId));
          const toAdd = guestItems.filter((g) => !existingIds.has(g.productId));
          for (const g of toAdd) {
            try {
              const res = await wishlistService.toggleWishlist({
                productId: g.productId,
                productSlug: g.productSlug,
                productName: g.productName,
                imageUrl: g.imageUrl,
                price: g.price,
                salePrice: g.salePrice,
                categoryName: g.categoryName,
              });
              serverItems = res.items;
            } catch {
              // skip failed guest merge item
            }
          }
          writeGuestWishlist([]);
        }

        if (active) {
          setItems(serverItems);
        }
      } catch {
        // Fallback smoothly to guest cache if backend wishlist endpoint isn't deployed yet
        if (active) {
          setItems(readGuestWishlist());
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    loadWishlist();

    return () => {
      active = false;
    };
  }, [authLoading, isLoggedIn]);

  const wishlistedSet = useMemo(
    () => new Set(items.map((item) => item.productId)),
    [items]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlistedSet.has(productId),
    [wishlistedSet]
  );

  const toggleItem = useCallback(
    async (req: WishlistToggleRequest): Promise<boolean> => {
      const currentlySaved = wishlistedSet.has(req.productId);
      const nextSaved = !currentlySaved;
      const previousItems = items;

      // Optimistic update (zero layout shift, instant feedback)
      if (currentlySaved) {
        const nextList = items.filter((i) => i.productId !== req.productId);
        setItems(nextList);
        if (!isLoggedIn) writeGuestWishlist(nextList);
      } else {
        const optimisticItem: WishlistItemResponse = {
          id: req.productId,
          productId: req.productId,
          productSlug: req.productSlug,
          productName: req.productName,
          imageUrl: req.imageUrl,
          price: req.price,
          salePrice: req.salePrice,
          categoryName: req.categoryName,
          createdAt: new Date().toISOString(),
        };
        const nextList = [optimisticItem, ...items];
        setItems(nextList);
        if (!isLoggedIn) writeGuestWishlist(nextList);
      }

      notify.success(nextSaved ? "Saved to wishlist" : "Removed from wishlist", {
        description: req.productName,
      });

      if (!isLoggedIn) {
        return nextSaved;
      }

      try {
        const res = await wishlistService.toggleWishlist(req);
        setItems(res.items);
        return res.wishlisted;
      } catch {
        // Revert cleanly or persist locally if API unavailable
        writeGuestWishlist(nextSaved ? [
          {
            id: req.productId,
            productId: req.productId,
            productSlug: req.productSlug,
            productName: req.productName,
            imageUrl: req.imageUrl,
            price: req.price,
            salePrice: req.salePrice,
            categoryName: req.categoryName,
            createdAt: new Date().toISOString(),
          },
          ...previousItems,
        ] : previousItems.filter((i) => i.productId !== req.productId));
        return nextSaved;
      }
    },
    [items, isLoggedIn, wishlistedSet]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      const nextList = items.filter((i) => i.productId !== productId);
      setItems(nextList);
      if (!isLoggedIn) {
        writeGuestWishlist(nextList);
        notify.info("Removed from wishlist");
        return;
      }
      try {
        const updated = await wishlistService.removeItem(productId);
        setItems(updated);
        notify.info("Removed from wishlist");
      } catch {
        writeGuestWishlist(nextList);
      }
    },
    [items, isLoggedIn]
  );

  const clearAll = useCallback(async () => {
    setItems([]);
    writeGuestWishlist([]);
    if (!isLoggedIn) {
      notify.info("Wishlist cleared");
      return;
    }
    try {
      await wishlistService.clearWishlist();
      notify.info("Wishlist cleared");
    } catch {
      // keep cleared locally
    }
  }, [isLoggedIn]);

  return (
    <WishlistContext.Provider
      value={{
        items,
        isLoading,
        count: items.length,
        isWishlisted,
        toggleItem,
        removeItem,
        clearAll,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist must be used within WishlistProvider");
  }
  return ctx;
}
