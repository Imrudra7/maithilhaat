"use client";

import React from "react";
import Link from "next/link";
import { Package, ChevronRight, Clock, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function MyOrdersPage() {
  const orders = [
    { id: "MH-992834", date: "Mar 03, 2026", total: 1999, status: "Processing", items: 1 },
    { id: "MH-881722", date: "Feb 12, 2026", total: 8500, status: "Delivered", items: 2 },
  ];

  return (
    <main className="min-h-screen bg-[#09090b] py-10">
      <div className="container mx-auto max-w-4xl px-4">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-indigo-400">
              Console Overview
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">
              Recent Orders
            </h1>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/orders">
              Open Live Orders
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id}
              className="mh-card-hover relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/60 p-5"
            >
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
                <div className="flex min-w-0 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
                    <Package className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-mono text-sm font-semibold text-white">
                      Order #{order.id}
                    </h3>
                    <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Placed on {order.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex w-full flex-wrap items-center justify-between gap-4 md:w-auto md:justify-end">
                  <div className="text-left md:text-right">
                    <p className="mh-num font-mono text-base font-semibold text-white">
                      ₹{order.total.toLocaleString()}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      {order.items} Items
                    </p>
                  </div>
                  <Badge variant={order.status === "Delivered" ? "success" : "default"}>
                    {order.status}
                  </Badge>
                  <Button asChild variant="ghost" size="icon-sm">
                    <Link href="/orders" aria-label={`Inspect ${order.id}`}>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
