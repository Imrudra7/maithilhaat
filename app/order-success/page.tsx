"use client";

import React from "react";
import { CheckCircle2, Package, Truck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function OrderSuccessPage() {
  return (
    <main className="min-h-[80vh] bg-background py-16">
      <div className="container mx-auto flex max-w-3xl flex-col items-center px-4 text-center">
        <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-400 shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)]">
          <CheckCircle2 className="h-10 w-10" />
        </div>

        <p className="font-mono text-xs uppercase tracking-widest text-emerald-400">
          Transaction Verified
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-foreground sm:text-5xl">
          Order Confirmed!
        </h1>
        <p className="mt-3 max-w-md text-sm leading-6 text-zinc-400 sm:text-base">
          Your handcrafted Mithila artwork order has been received and queued for protective studio packaging.
        </p>

        <div className="my-10 grid w-full grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-5">
            <Package className="mx-auto mb-2.5 h-5 w-5 text-indigo-400" />
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
              Status
            </h3>
            <p className="mt-1 text-sm font-semibold text-foreground">Confirmed</p>
          </div>
          <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-5">
            <Truck className="mx-auto mb-2.5 h-5 w-5 text-indigo-400" />
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
              Dispatch
            </h3>
            <p className="mt-1 text-sm font-semibold text-foreground">Insured Transit</p>
          </div>
          <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-5">
            <CheckCircle2 className="mx-auto mb-2.5 h-5 w-5 text-emerald-400" />
            <h3 className="font-mono text-xs uppercase tracking-wider text-zinc-400">
              Receipt
            </h3>
            <p className="mt-1 text-sm font-semibold text-foreground">Ready in Orders</p>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11 rounded-xl px-7">
            <Link href="/orders">Track My Orders</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11 rounded-xl px-7">
            <Link href="/shop">
              Continue Exploring
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
