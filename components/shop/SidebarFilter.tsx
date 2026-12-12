"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { productService } from "@/lib/services/product-service";
import { CategoryResponse } from "@/types/product";
import { Skeleton } from "@/components/ui/skeleton";
import { Check, SlidersHorizontal } from "lucide-react";

export default function SidebarFilter() {
  const searchParams = useSearchParams();
  const selectedCategoryId = searchParams.get("categoryId");
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCats = async () => {
      try {
        const data = await productService.getCategoryTree();
        setCategories(data);
      } catch (error) {
        console.error("Categories load fail!", error);
      } finally {
        setLoading(false);
      }
    };
    fetchCats();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-3 flex items-center gap-2">
          <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-400" />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
            Categories
          </h3>
        </div>

        {loading ? (
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, index) => (
              <Skeleton key={index} className="h-10 w-full rounded-lg" />
            ))}
          </div>
        ) : (
          <div className="space-y-1.5">
            <Link
              href="/shop"
              className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                !selectedCategoryId
                  ? "border-indigo-500/35 bg-indigo-500/15 text-indigo-200"
                  : "border-transparent bg-zinc-900/50 text-zinc-400 hover:border-foreground/10 hover:bg-zinc-900 hover:text-zinc-100"
              }`}
            >
              <span>All Products</span>
              {!selectedCategoryId && <Check className="h-3.5 w-3.5 text-indigo-400" />}
            </Link>

            {categories.map((cat) => {
              const active = selectedCategoryId === cat.id;
              return (
                <Link
                  key={cat.id}
                  href={`/shop?categoryId=${cat.id}`}
                  className={`flex items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "border-indigo-500/35 bg-indigo-500/15 text-indigo-200"
                      : "border-transparent bg-zinc-900/50 text-zinc-400 hover:border-foreground/10 hover:bg-zinc-900 hover:text-zinc-100"
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-indigo-400" />}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
