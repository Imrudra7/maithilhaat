"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Package,
  PackageOpen,
  ReceiptText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Truck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";
import { orderService, OrderResponse } from "@/lib/services/order-service";

const fallbackImage = "/images/maithil-art-gallery-hero.png";

const orderCareCards = [
  {
    Icon: ShieldCheck,
    title: "Craft Protection",
    copy: "Multi-layer archival wrapping on every handmade order.",
  },
  {
    Icon: Truck,
    title: "Live Tracking",
    copy: "Step-by-step fulfillment status from studio to home.",
  },
  {
    Icon: ReceiptText,
    title: "Transparent Ledger",
    copy: "Full itemized pricing, savings, and fee breakdown.",
  },
];

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

function getStatusMeta(status: string) {
  const s = (status || "").toUpperCase().replace(/^ORDER_/, "");
  if (s === "DELIVERED") {
    return {
      label: "Delivered",
      badge: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
      panel: "border-emerald-500/25 bg-emerald-500/10",
      accent: "text-emerald-400",
      Icon: CheckCircle2,
    };
  }
  if (s === "SHIPPED" || s === "OUT_FOR_DELIVERY") {
    return {
      label: s === "SHIPPED" ? "Shipped" : "Out for Delivery",
      badge: "border-sky-500/30 bg-sky-500/15 text-sky-300",
      panel: "border-sky-500/25 bg-sky-500/10",
      accent: "text-sky-400",
      Icon: Truck,
    };
  }
  if (s === "CONFIRMED" || s === "PAID" || s === "PACKED" || s === "PROCESSING") {
    return {
      label: s.charAt(0) + s.slice(1).toLowerCase(),
      badge: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
      panel: "border-indigo-500/25 bg-indigo-500/10",
      accent: "text-indigo-400",
      Icon: Package,
    };
  }
  if (s === "CANCELLED" || s === "FAILED" || s === "PAYMENT_FAILED" || s === "EXPIRED") {
    return {
      label: s.replaceAll("_", " "),
      badge: "border-red-500/30 bg-red-500/15 text-red-300",
      panel: "border-red-500/25 bg-red-500/10",
      accent: "text-red-400",
      Icon: XCircle,
    };
  }
  return {
    label: s.replaceAll("_", " ") || "Pending",
    badge: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    panel: "border-amber-500/25 bg-amber-500/10",
    accent: "text-amber-400",
    Icon: Clock,
  };
}

function OrderSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col gap-4 rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-4">
            <Skeleton className="h-16 w-16 shrink-0 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-32 rounded-full" />
              <Skeleton className="h-5 w-48" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Skeleton className="h-10 w-24" />
            <Skeleton className="h-10 w-10 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function OrdersPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "DELIVERED" | "PENDING">("ALL");

  const loadOrders = async () => {
    try {
      setLoading(true);
      const data = await orderService.getOrders();
      const sorted = [...(data ?? [])].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setOrders(sorted);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
      notify.error("Could not load your orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      router.replace("/login?redirect=/orders");
      return;
    }
    loadOrders();
  }, [authLoading, isLoggedIn, router]);

  const summary = useMemo(() => {
    const totalSpent = orders.reduce((acc, o) => acc + Number(o.toPay ?? 0), 0);
    const totalPieces = orders.reduce(
      (acc, o) => acc + o.items.reduce((sum, item) => sum + item.quantity, 0),
      0
    );
    const delivered = orders.filter((o) => o.status === "DELIVERED").length;
    const pendingPayment = orders.filter((o) => o.status === "PENDING_PAYMENT").length;
    const activeOrders = orders.length - delivered;
    return { totalSpent, totalPieces, delivered, pendingPayment, activeOrders };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "DELIVERED") {
      return orders.filter((o) => o.status === "DELIVERED");
    }
    if (statusFilter === "PENDING") {
      return orders.filter((o) => o.status === "PENDING_PAYMENT");
    }
    if (statusFilter === "ACTIVE") {
      return orders.filter(
        (o) => !["DELIVERED", "CANCELLED", "FAILED", "PAYMENT_FAILED"].includes(o.status)
      );
    }
    return orders;
  }, [orders, statusFilter]);

  return (
    <main className="min-h-screen bg-background py-6 sm:py-10">
      <div className="container mx-auto max-w-6xl space-y-6 px-3 sm:px-4">
        {/* Hero Header */}
        <section className="mh-surface-elevated relative overflow-hidden rounded-2xl p-5 sm:p-7">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Collector Ledger
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Order History
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Inspect payment confirmations, studio dispatch stages, and itemized receipts.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5">
                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Orders
                </p>
                <p className="mh-num mt-1 font-mono text-base font-semibold text-foreground sm:text-xl">
                  {loading ? "—" : orders.length}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5">
                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Pieces
                </p>
                <p className="mh-num mt-1 font-mono text-base font-semibold text-indigo-300 sm:text-xl">
                  {loading ? "—" : summary.totalPieces}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5">
                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Spent
                </p>
                <p className="mh-num mt-1 truncate font-mono text-sm font-semibold text-emerald-400 sm:text-xl">
                  {loading ? "—" : `₹${summary.totalSpent.toLocaleString()}`}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Main Grid */}
        <section className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
          {/* Sidebar */}
          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-5">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-400">
                  Overview
                </span>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={loadOrders}
                  disabled={loading}
                  aria-label="Refresh orders"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                </Button>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Active / In-Flight</span>
                  <span className="mh-num font-mono font-semibold text-foreground">
                    {loading ? "—" : summary.activeOrders}
                  </span>
                </div>
                <Separator className="bg-foreground/[0.06]" />
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Delivered</span>
                  <span className="mh-num font-mono font-semibold text-emerald-400">
                    {loading ? "—" : summary.delivered}
                  </span>
                </div>
                <Separator className="bg-foreground/[0.06]" />
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Pending Payment</span>
                  <span className="mh-num font-mono font-semibold text-amber-400">
                    {loading ? "—" : summary.pendingPayment}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/50 p-5 space-y-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                <CreditCard className="h-4 w-4 text-indigo-400" />
                Invoice &amp; Support
              </div>
              <p className="text-xs leading-5 text-zinc-400">
                Select any order card to inspect live shipment timeline, delivery address, and full fee breakdown.
              </p>
            </div>
          </aside>

          {/* Orders List */}
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h2 className="text-lg font-semibold text-foreground">Recent Purchases</h2>

              <div className="flex flex-wrap gap-1.5">
                {[
                  { key: "ALL", label: "All" },
                  { key: "ACTIVE", label: "Active" },
                  { key: "DELIVERED", label: "Delivered" },
                  { key: "PENDING", label: "Pending Pay" },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() =>
                      setStatusFilter(tab.key as "ALL" | "ACTIVE" | "DELIVERED" | "PENDING")
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      statusFilter === tab.key
                        ? "border-indigo-500/40 bg-indigo-500/15 text-indigo-200"
                        : "border-foreground/[0.08] bg-zinc-900/70 text-zinc-400 hover:text-foreground"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <OrderSkeleton />
            ) : filteredOrders.length === 0 ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-foreground/12 bg-zinc-900/40 px-6 py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
                  <PackageOpen className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-foreground">
                  {orders.length === 0 ? "No orders placed yet" : "No orders match this filter"}
                </h3>
                <p className="mt-1.5 max-w-sm text-sm text-zinc-400">
                  {orders.length === 0
                    ? "Your collected Mithila pieces will appear here with real-time tracking."
                    : "Switch filter tabs to view your other orders."}
                </p>
                <Button onClick={() => router.push("/shop")} className="mt-6">
                  Browse Catalog
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredOrders.map((order) => {
                  const orderDate = formatDate(order.createdAt);
                  const statusMeta = getStatusMeta(order.status);
                  const StatusIcon = statusMeta.Icon;
                  const totalItems = order.items.reduce((acc, curr) => acc + curr.quantity, 0);
                  const primaryItem = order.items[0];

                  return (
                    <button
                      type="button"
                      key={order.orderId}
                      onClick={() => router.push(`/orders/${order.orderId}`)}
                      className="mh-card-hover group w-full rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-4 text-left backdrop-blur-xl sm:p-5 cursor-pointer"
                    >
                      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                        <div className="flex min-w-0 items-center gap-4">
                          <div className="flex -space-x-3 shrink-0">
                            {order.items.slice(0, 3).map((item, idx) => (
                              <div
                                key={item.orderItemId}
                                className="h-14 w-14 overflow-hidden rounded-xl border-2 border-zinc-900 bg-zinc-800"
                                style={{ zIndex: 4 - idx }}
                              >
                                <img
                                  src={item.imageUrl || fallbackImage}
                                  alt={item.productName}
                                  onError={(e) => {
                                    (e.currentTarget as HTMLImageElement).src = fallbackImage;
                                  }}
                                  className="h-full w-full object-cover"
                                />
                              </div>
                            ))}
                            {order.items.length > 3 && (
                              <div className="flex h-14 w-14 items-center justify-center rounded-xl border-2 border-zinc-900 bg-zinc-800 font-mono text-xs font-semibold text-zinc-300">
                                +{order.items.length - 3}
                              </div>
                            )}
                          </div>

                          <div className="min-w-0 space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge className={statusMeta.badge}>
                                <StatusIcon className="h-3 w-3" />
                                {statusMeta.label}
                              </Badge>
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-500">
                                <Calendar className="h-3 w-3" />
                                {orderDate}
                              </span>
                            </div>

                            <h3 className="truncate text-base font-semibold text-foreground group-hover:text-indigo-300">
                              {primaryItem?.productName ?? "MaithilHaat Order"}
                              {order.items.length > 1 && ` + ${order.items.length - 1} more`}
                            </h3>
                            <p className="truncate font-mono text-xs text-zinc-500">
                              ID: {order.orderId}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-5 border-t border-foreground/[0.06] pt-3 md:border-t-0 md:pt-0">
                          <div className="flex items-center gap-6 text-left md:text-right">
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                                Pieces
                              </p>
                              <p className="mh-num font-mono text-sm font-semibold text-zinc-200">
                                {totalItems}
                              </p>
                            </div>
                            <div>
                              <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                                Total
                              </p>
                              <p className="mh-num font-mono text-base font-semibold text-foreground">
                                ₹{Number(order.toPay ?? 0).toLocaleString()}
                              </p>
                            </div>
                          </div>

                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${statusMeta.panel} ${statusMeta.accent} transition-transform group-hover:translate-x-0.5`}
                          >
                            <ChevronRight className="h-4 w-4" />
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid gap-3 pt-2 md:grid-cols-3">
              {orderCareCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-foreground/[0.08] bg-zinc-900/45 p-4"
                >
                  <card.Icon className="h-4 w-4 text-indigo-400" />
                  <h3 className="mt-2.5 text-sm font-semibold text-foreground">{card.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">{card.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
