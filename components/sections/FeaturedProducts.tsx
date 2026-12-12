"use client";

import React, { useEffect, useMemo, useState } from "react";
import { PackageOpen } from "lucide-react";
import ProductCard from "@/components/cards/ProductCard";
import { Skeleton } from "@/components/ui/skeleton";
import { productService } from "@/lib/services/product-service";
import { ProductResponse } from "@/types/product";

export default function FeaturedProducts() {
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const data = await productService.getAllProducts();
        setProducts(data);
      } catch (error) {
        console.error("Featured products load fail!", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const featuredProducts = useMemo(() => {
    return products
      .filter((product) => product.isActive && product.variants?.length > 0)
      .sort(
        (first, second) =>
          new Date(second.createdAt).getTime() -
          new Date(first.createdAt).getTime()
      )
      .slice(0, 8);
  }, [products]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-3 min-[345px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="flex flex-col overflow-hidden rounded-2xl border border-foreground/[0.08] bg-zinc-900/50"
          >
            <Skeleton className="aspect-[4/3] w-full rounded-none border-0" />
            <div className="space-y-2.5 p-3 sm:space-y-3 sm:p-4">
              <Skeleton className="h-3 w-16" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-24" />
              <div className="pt-1">
                <Skeleton className="h-8 w-full rounded-lg" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (featuredProducts.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-foreground/10 bg-zinc-900/40 px-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
          <PackageOpen className="h-6 w-6" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground">
            Fresh collection is being curated
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            Artisans are preparing new handmade pieces for this drop.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mh-fade-in grid grid-cols-1 gap-3 min-[345px]:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      {featuredProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
