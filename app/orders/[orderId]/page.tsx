"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  Clock,
  CreditCard,
  Download,
  Loader2,
  MapPin,
  Package,
  PackageCheck,
  Palette,
  Pencil,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";
import {
  DEFAULT_ORDER_STAGES,
  orderService,
  OrderResponse,
  OrderStageDefinition,
} from "@/lib/services/order-service";
import { cartService } from "@/lib/services/cart-service";
import { paymentService } from "@/lib/services/payment-service";
import { openRazorpay } from "@/lib/payment/razorpay";
import { printOrderInvoice } from "@/lib/invoice/printOrderInvoice";

const fallbackImage = "/images/maithil-art-gallery-hero.png";

const stageIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  ORDER_PAYMENT_PENDING: ShoppingBag,
  ORDER_CONFIRMED: CreditCard,
  ORDER_PROCESSING: Clock,
  ORDER_PACKED: Package,
  ORDER_SHIPPED: Truck,
  ORDER_OUT_FOR_DELIVERY: Truck,
  ORDER_DELIVERED: PackageCheck,
};

const supportCards = [
  {
    Icon: ShieldCheck,
    title: "Protected Artworks",
    copy: "Covered against transit damage with studio replacement support.",
  },
  {
    Icon: BadgeCheck,
    title: "Verified Provenance",
    copy: "Authenticated Mithila crafts packed cleanly from source.",
  },
  {
    Icon: RotateCcw,
    title: "Collector Assistance",
    copy: "Reach out anytime with your Order ID for delivery help.",
  },
];

function formatAmount(val: number | undefined) {
  return `₹${Number(val ?? 0).toLocaleString()}`;
}

function formatDate(dateStr: string) {
  try {
    return new Date(dateStr).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return dateStr;
  }
}

function getOrderStatusInfo(
  status: string,
  stages: OrderStageDefinition[],
  aliases: Record<string, string>,
  journeyStages: OrderStageDefinition[]
) {
  const up = (status || "").trim().toUpperCase();
  const canonical = aliases[up] || up;
  const matched = stages.find((st) => st.code === canonical);
  const s = canonical.replace(/^ORDER_/, "");

  const journeyIndex = matched?.failure
    ? -1
    : Math.max(
        0,
        journeyStages.findIndex((st) => st.code === canonical)
      );

  if (s === "DELIVERED") {
    return {
      label: matched?.label || "Delivered",
      headline: matched?.headline || "Delivered to your doorstep",
      copy: matched?.copy || "Your handcrafted Mithila collection has arrived safely.",
      badge: "border-emerald-500/30 bg-emerald-500/15 text-emerald-300",
      Icon: CheckCircle2,
      journeyIndex: journeyStages.length - 1,
    };
  }
  if (s === "SHIPPED" || s === "OUT_FOR_DELIVERY") {
    return {
      label: matched?.label || (s === "SHIPPED" ? "In Transit" : "Out for Delivery"),
      headline: matched?.headline || "On its way to you",
      copy: matched?.copy || "Your parcel has left the Mithila hub and is traveling with our carrier.",
      badge: "border-sky-500/30 bg-sky-500/15 text-sky-300",
      Icon: Truck,
      journeyIndex,
    };
  }
  if (s === "PACKED" || s === "PROCESSING") {
    return {
      label: matched?.label || "Packing",
      headline: matched?.headline || "Being packed at the studio",
      copy: matched?.copy || "Artisans are carefully wrapping and sealing your pieces for dispatch.",
      badge: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
      Icon: Package,
      journeyIndex,
    };
  }
  if (s === "CONFIRMED" || s === "PAID") {
    return {
      label: matched?.label || "Confirmed",
      headline: matched?.headline || "Order & payment confirmed",
      copy: matched?.copy || "Your order is confirmed and queued for protective studio packaging.",
      badge: "border-indigo-500/30 bg-indigo-500/15 text-indigo-300",
      Icon: CheckCircle2,
      journeyIndex,
    };
  }
  if (matched?.failure || s === "CANCELLED" || s === "FAILED" || s === "PAYMENT_FAILED" || s === "EXPIRED") {
    return {
      label: matched?.label || s.replaceAll("_", " "),
      headline: matched?.headline || "Order did not complete",
      copy: matched?.copy || "This order was cancelled or payment could not be verified.",
      badge: "border-red-500/30 bg-red-500/15 text-red-300",
      Icon: XCircle,
      journeyIndex: -1,
    };
  }
  return {
    label: matched?.label || s.replaceAll("_", " ") || "Pending",
    headline: matched?.headline || "Awaiting payment confirmation",
    copy: matched?.copy || "Your order reservation is ready; complete payment verification to dispatch.",
    badge: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    Icon: Clock,
    journeyIndex,
  };
}

function OrderDetailSkeleton() {
  return (
    <main className="min-h-screen bg-background py-6 sm:py-8">
      <div className="container mx-auto max-w-6xl space-y-6 px-3 sm:px-4">
        <Skeleton className="h-52 w-full rounded-2xl" />
        <Skeleton className="h-36 w-full rounded-2xl" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <Skeleton className="h-80 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      </div>
    </main>
  );
}

export default function OrderDetailsPage() {
  const { orderId } = useParams();
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();

  const [order, setOrder] = useState<OrderResponse | null>(null);
  const [stages, setStages] = useState<OrderStageDefinition[]>(DEFAULT_ORDER_STAGES);
  const [stageAliases, setStageAliases] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [confirmCancel, setConfirmCancel] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [isRetryingPayment, setIsRetryingPayment] = useState<"RAZORPAY" | "UPI" | null>(null);

  const [editingAddress, setEditingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addrFullName, setAddrFullName] = useState("");
  const [addrPhone, setAddrPhone] = useState("");
  const [addrLine1, setAddrLine1] = useState("");
  const [addrCity, setAddrCity] = useState("");
  const [addrPostalCode, setAddrPostalCode] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!isLoggedIn) {
      router.replace(`/login?redirect=/orders/${orderId}`);
      return;
    }

    const fetchOrder = async () => {
      try {
        setLoading(true);
        const [data, stageMeta] = await Promise.all([
          orderService.getOrder(String(orderId)),
          orderService.getOrderStages(),
        ]);
        setOrder(data);
        if (stageMeta?.stages?.length) setStages(stageMeta.stages);
        if (stageMeta?.aliases) setStageAliases(stageMeta.aliases);
        setAddrFullName(data.address.fullName ?? "");
        setAddrPhone(data.address.phoneNumber ?? "");
        setAddrLine1(data.address.addressLine1 ?? "");
        setAddrCity(data.address.city ?? "");
        setAddrPostalCode(data.address.postalCode ?? "");
      } catch (error) {
        console.error("Failed to fetch order details:", error);
        notify.error("Could not load order details");
      } finally {
        setLoading(false);
      }
    };

    if (orderId) fetchOrder();
  }, [authLoading, isLoggedIn, orderId, router]);

  const journeyStages = useMemo(
    () => stages.filter((s) => s.journeyVisible),
    [stages]
  );

  const summary = useMemo(() => {
    if (!order) return null;
    const statusMeta = getOrderStatusInfo(order.status, stages, stageAliases, journeyStages);
    const totalPieces = order.items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = Number(order.itemTotalAmount ?? 0);
    const discounted = Number(order.discountedItemTotalAmount ?? subtotal);
    const savings = Math.max(0, subtotal - discounted);
    const updatedDate = formatDate(order.updatedAt || order.createdAt);
    const normalizedStatus = (order.status || "").toUpperCase().replace(/^ORDER_/, "");
    const normalizedPaymentStatus = (order.paymentStatus || "").toUpperCase();
    const canModifyOrder = ["PENDING_PAYMENT", "PAYMENT_PENDING", "CREATED", "CONFIRMED", "PAID"].includes(
      normalizedStatus
    );
    const canRetryPayment =
      ["PAYMENT_PENDING", "CREATED", "PENDING_PAYMENT", "PAYMENT_FAILED"].includes(normalizedStatus) &&
      !["PAYMENT_SUCCESS", "COD_PENDING", "COD_CONFIRMED"].includes(normalizedPaymentStatus);

    return { statusMeta, totalPieces, subtotal, savings, updatedDate, canModifyOrder, canRetryPayment };
  }, [journeyStages, order, stageAliases, stages]);

  const handleRetryPayment = async (gateway: "RAZORPAY" | "UPI") => {
    if (!order || isRetryingPayment) return;

    const paymentWindow = gateway === "UPI" ? window.open("about:blank", "_blank") : null;
    if (gateway === "UPI" && !paymentWindow) {
      notify.warning("Popup blocked", {
        description: "Please allow popups for MaithilHaat to open UPI checkout.",
      });
      return;
    }

    setIsRetryingPayment(gateway);
    try {
      const idempKey = crypto.randomUUID();
      if (gateway === "RAZORPAY") {
        const payment = await paymentService.createPayment({ orderId: order.orderId }, idempKey);
        const result = await openRazorpay(
          payment,
          async () => {
            const refreshed = await orderService.getOrder(order.orderId);
            setOrder(refreshed);
            notify.success("Payment verified & order confirmed!");
      cartService.markCartCleared();
          },
          {
            name: order.address?.fullName,
            contact: order.address?.phoneNumber,
          }
        );
        if (result.status === "dismissed") {
          notify.warning("Payment window closed before completion.");
        }
      } else {
        const payment = await paymentService.createPaymentUPIGateway(
          { orderId: order.orderId },
          idempKey
        );
        const paymentUrl = payment.upiPaymentResponse?.paymentUrl;
        if (!paymentUrl) {
          throw new Error("Payment URL was not received from gateway.");
        }
        paymentWindow!.location.replace(paymentUrl);
        notify.info("UPI tab opened", {
          description: "Complete payment in the new tab and refresh status.",
        });
      }
    } catch (error) {
      if (paymentWindow && !paymentWindow.closed) {
        paymentWindow.close();
      }
      console.error("Retry payment failed:", error);
      notify.error("Could not start payment", {
        description: "Please try again or choose the alternate payment method.",
      });
    } finally {
      setIsRetryingPayment(null);
    }
  };

  const handleCancelOrder = async () => {
    if (!order || isCancelling) return;
    setIsCancelling(true);
    try {
      const updated = await orderService.cancelOrder(order.orderId);
      setOrder(updated);
      setConfirmCancel(false);
      notify.success("Order cancelled", {
        description: "Your order has been cancelled successfully.",
      });
    } catch (error: unknown) {
      console.error("Cancel order failed:", error);
      const apiMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Orders already in dispatch cannot be cancelled online.";
      notify.error("Unable to cancel order", {
        description: apiMsg,
      });
    } finally {
      setIsCancelling(false);
    }
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!order || savingAddress) return;

    if (!addrFullName.trim() || !addrLine1.trim() || !addrCity.trim() || !/^\d{6}$/.test(addrPostalCode.trim())) {
      notify.warning("Please enter valid name, street, city & 6-digit pincode");
      return;
    }

    setSavingAddress(true);
    try {
      const updated = await orderService.updateAddress(order.orderId, {
        fullName: addrFullName.trim(),
        phoneNumber: addrPhone.trim(),
        addressLine1: addrLine1.trim(),
        addressLine2: order.address.addressLine2,
        landmark: order.address.landmark,
        city: addrCity.trim(),
        state: order.address.state || "Bihar",
        country: order.address.country || "India",
        postalCode: addrPostalCode.trim(),
      });
      setOrder(updated);
      setEditingAddress(false);
      notify.success("Shipping address updated");
    } catch (error: unknown) {
      console.error("Address update failed:", error);
      const apiMsg =
        (error as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Could not update delivery address";
      notify.error("Could not update delivery address", {
        description: apiMsg,
      });
    } finally {
      setSavingAddress(false);
    }
  };

  if (authLoading || loading) {
    return <OrderDetailSkeleton />;
  }

  if (!order || !summary) {
    return (
      <main className="flex min-h-[70vh] flex-col items-center justify-center gap-4 bg-background px-4 text-center">
        <h2 className="text-2xl font-semibold text-foreground">Order not found</h2>
        <p className="text-sm text-zinc-400">
          We could not locate this order under your account.
        </p>
        <Button onClick={() => router.push("/orders")} variant="outline">
          Back to Orders
        </Button>
      </main>
    );
  }

  const StatusIcon = summary.statusMeta.Icon;
  const activeJourneyIndex = summary.statusMeta.journeyIndex;

  return (
    <main className="min-h-screen bg-background py-5 sm:py-10">
      <div className="container mx-auto max-w-6xl space-y-5 px-3 sm:space-y-6 sm:px-4">
        {/* Hero Status Card */}
        <section className="mh-surface-elevated mh-fade-up relative overflow-hidden rounded-2xl p-4 sm:p-8">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

          <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-end">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/orders")}
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Orders
                </Button>
                <Badge className={summary.statusMeta.badge}>
                  <StatusIcon className="h-3.5 w-3.5" />
                  {summary.statusMeta.label}
                </Badge>
              </div>

              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  {summary.statusMeta.headline}
                </h1>
                <p className="mt-2 max-w-2xl text-xs leading-5 text-zinc-400 sm:text-sm sm:leading-6">
                  {summary.statusMeta.copy}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex max-w-full flex-wrap items-center gap-2 rounded-lg border border-foreground/[0.08] bg-zinc-950/70 px-3 py-2 text-xs">
                  <span className="font-mono uppercase tracking-wider text-zinc-500">
                    Order ID
                  </span>
                  <span className="break-all font-mono text-indigo-300">
                    {order.orderId}
                  </span>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (!printOrderInvoice(order)) {
                      notify.error("Pop-up blocked. Please allow pop-ups to download your invoice.");
                    }
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Invoice
                </Button>

                {summary.canRetryPayment && (
                  <>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isRetryingPayment !== null}
                      onClick={() => handleRetryPayment("RAZORPAY")}
                    >
                      {isRetryingPayment === "RAZORPAY" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CreditCard className="h-3.5 w-3.5" />
                      )}
                      Pay with Razorpay
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isRetryingPayment !== null}
                      onClick={() => handleRetryPayment("UPI")}
                    >
                      {isRetryingPayment === "UPI" ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CreditCard className="h-3.5 w-3.5" />
                      )}
                      Pay via UPI
                    </Button>
                  </>
                )}

                {summary.canModifyOrder && !confirmCancel && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => setConfirmCancel(true)}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Cancel Order
                  </Button>
                )}
              </div>

              {confirmCancel && (
                <div className="mh-fade-in flex flex-col gap-3 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-medium text-red-200">
                    Confirm cancelling this order? Any online capture will follow refund rules.
                  </p>
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setConfirmCancel(false)}
                      disabled={isCancelling}
                    >
                      Keep Order
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={handleCancelOrder}
                      disabled={isCancelling}
                    >
                      {isCancelling && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Yes, Cancel
                    </Button>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5">
                <ShoppingBag className="mb-1.5 h-4 w-4 text-indigo-400 sm:mb-2" />
                <p className="mh-num font-mono text-base font-semibold text-foreground sm:text-xl">
                  {order.items.length}
                </p>
                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  SKUs
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5">
                <Palette className="mb-1.5 h-4 w-4 text-violet-400 sm:mb-2" />
                <p className="mh-num font-mono text-base font-semibold text-foreground sm:text-xl">
                  {summary.totalPieces}
                </p>
                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Pieces
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-foreground/[0.08] bg-zinc-900/75 p-2.5 sm:p-3.5">
                <CreditCard className="mb-1.5 h-4 w-4 text-emerald-400 sm:mb-2" />
                <p className="mh-num truncate font-mono text-sm font-semibold text-emerald-400 sm:text-lg">
                  {formatAmount(order.toPay)}
                </p>
                <p className="truncate font-mono text-[9px] uppercase tracking-wider text-zinc-500 sm:text-[10px]">
                  Total
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Journey Stepper */}
        <section className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-4 sm:p-6">
          <div className="mb-4 flex flex-col gap-1.5 sm:mb-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-400">
                Fulfillment Pipeline
              </p>
              <h2 className="mt-1 text-lg font-semibold text-foreground">Order Journey</h2>
            </div>
            <p className="font-mono text-xs text-zinc-500">
              Updated {summary.updatedDate}
            </p>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7 md:gap-3">
            {journeyStages.map((step, index) => {
              const isDone = activeJourneyIndex >= index;
              const isCurrent = activeJourneyIndex === index;
              const isBlocked = activeJourneyIndex < 0;
              const StepIcon = stageIconMap[step.code] || Package;

              return (
                <div
                  key={step.code}
                  className={`rounded-xl border p-3 transition-all sm:p-3.5 ${
                    isCurrent && !isBlocked
                      ? "border-emerald-600/45 bg-emerald-500/12 text-emerald-950 ring-1 ring-emerald-500/20 dark:border-emerald-400/45 dark:bg-emerald-500/15 dark:text-emerald-50"
                      : isDone && !isBlocked
                      ? "border-indigo-600/35 bg-indigo-500/10 text-indigo-950 dark:border-indigo-400/35 dark:bg-indigo-500/12 dark:text-indigo-50"
                      : "border-foreground/[0.08] bg-card/60 text-zinc-500 dark:bg-zinc-950/60 dark:text-zinc-400"
                  }`}
                >
                  <div className="flex items-center gap-3 md:block">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                        isCurrent && !isBlocked
                          ? "border-emerald-600/35 bg-emerald-600 text-white shadow-sm dark:border-emerald-400/35 dark:bg-emerald-500/25 dark:text-emerald-200"
                          : isDone && !isBlocked
                          ? "border-indigo-600/30 bg-indigo-600 text-white shadow-sm dark:border-indigo-400/30 dark:bg-indigo-500/25 dark:text-indigo-200"
                          : "border-foreground/[0.08] bg-zinc-900/80 text-zinc-500"
                      }`}
                    >
                      <StepIcon className="h-4 w-4" />
                    </div>
                    <div className="md:mt-3">
                      <p className="text-xs font-semibold">{step.journeyLabel || step.label}</p>
                      <p
                        className={`mt-0.5 font-mono text-[10px] font-medium uppercase tracking-wider ${
                          isCurrent && !isBlocked
                            ? "text-emerald-700 dark:text-emerald-300"
                            : isDone && !isBlocked
                            ? "text-indigo-700 dark:text-indigo-300"
                            : "text-zinc-500"
                        }`}
                      >
                        {isDone && !isBlocked ? "Completed" : "Pending"}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Items + Shipping & Total */}
        <section className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
          <div className="space-y-5 sm:space-y-6">
            <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/55 p-4 sm:p-6">
              <div className="mb-4 flex flex-col gap-3 sm:mb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-400">
                    Line Items
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-foreground">
                    Pieces in this order
                  </h2>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push("/shop")}
                >
                  Collect More
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>

              <div className="space-y-3">
                {order.items.map((item) => {
                  const originalTotal = item.unitPrice * item.quantity;
                  const saved = Math.max(originalTotal - item.totalAmount, 0);

                  return (
                    <article
                      key={item.orderItemId}
                      className="flex flex-col gap-3 rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-3.5 sm:flex-row sm:items-center sm:gap-4"
                    >
                      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-foreground/10 bg-zinc-900">
                        <img
                          src={item.imageUrl || fallbackImage}
                          alt={item.productName}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = fallbackImage;
                          }}
                          className="h-full w-full object-cover"
                        />
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2 sm:flex-row sm:items-center">
                        <div className="min-w-0">
                          <p className="font-mono text-[10px] uppercase tracking-wider text-indigo-300">
                            {item.variantLabel || "Handmade Piece"}
                          </p>
                          <h3 className="mt-0.5 truncate text-base font-semibold text-foreground">
                            {item.productName}
                          </h3>
                          <p className="mt-1 font-mono text-xs text-zinc-400">
                            Qty {item.quantity}
                            {item.uom ? ` · ${item.packSize} ${item.uom}` : ""}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          {saved > 0 && (
                            <p className="mh-num font-mono text-[11px] text-emerald-400">
                              Saved {formatAmount(saved)}
                            </p>
                          )}
                          <p className="mh-num font-mono text-base font-semibold text-foreground">
                            {formatAmount(item.totalAmount)}
                          </p>
                          {item.discountedPrice < item.unitPrice && (
                            <p className="mh-num font-mono text-xs text-zinc-500 line-through">
                              {formatAmount(originalTotal)}
                            </p>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              {supportCards.map((card) => (
                <div
                  key={card.title}
                  className="rounded-xl border border-foreground/[0.08] bg-zinc-900/45 p-4"
                >
                  <card.Icon className="h-4 w-4 text-indigo-400" />
                  <h3 className="mt-2.5 text-sm font-semibold text-foreground">
                    {card.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-zinc-400">{card.copy}</p>
                </div>
              ))}
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-foreground/[0.08] bg-zinc-900/60 p-5">
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-indigo-500/25 bg-indigo-500/15 text-indigo-300">
                    <MapPin className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      Destination
                    </p>
                    <h2 className="text-base font-semibold text-foreground">
                      Shipping Address
                    </h2>
                  </div>
                </div>

                {summary.canModifyOrder && !editingAddress && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={() => setEditingAddress(true)}
                  >
                    <Pencil className="h-3 w-3" /> Edit
                  </Button>
                )}
              </div>

              {editingAddress ? (
                <form onSubmit={handleSaveAddress} className="space-y-3">
                  <Input
                    value={addrFullName}
                    onChange={(e) => setAddrFullName(e.target.value)}
                    placeholder="Recipient Name"
                  />
                  <Input
                    value={addrPhone}
                    onChange={(e) => setAddrPhone(e.target.value)}
                    placeholder="Mobile Number"
                  />
                  <Input
                    value={addrLine1}
                    onChange={(e) => setAddrLine1(e.target.value)}
                    placeholder="Street Address"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                    />
                    <Input
                      value={addrPostalCode}
                      onChange={(e) => setAddrPostalCode(e.target.value)}
                      placeholder="Pincode"
                    />
                  </div>
                  <div className="flex gap-2 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => setEditingAddress(false)}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      size="sm"
                      className="flex-1"
                      disabled={savingAddress}
                    >
                      {savingAddress && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Save
                    </Button>
                  </div>
                </form>
              ) : (
                <div className="space-y-1.5 text-sm text-zinc-300">
                  <p className="font-semibold text-foreground">{order.address.fullName}</p>
                  <p className="font-mono text-xs text-indigo-300">
                    {order.address.phoneNumber}
                  </p>
                  <Separator className="my-2.5 bg-foreground/[0.06]" />
                  <p className="text-xs leading-5 text-zinc-400">
                    {order.address.addressLine1}
                  </p>
                  {order.address.addressLine2 && (
                    <p className="text-xs text-zinc-400">{order.address.addressLine2}</p>
                  )}
                  {order.address.landmark && (
                    <p className="text-xs text-zinc-500">
                      Landmark: {order.address.landmark}
                    </p>
                  )}
                  <p className="text-xs text-zinc-300">
                    {order.address.city}, {order.address.state} -{" "}
                    <span className="font-mono">{order.address.postalCode}</span>
                  </p>
                  <p className="text-xs text-zinc-500">{order.address.country}</p>
                </div>
              )}
            </div>

            <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-5">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-widest text-indigo-400">
                    Receipt
                  </p>
                  <h2 className="mt-0.5 text-lg font-semibold text-foreground">
                    Payment Summary
                  </h2>
                </div>
                <CreditCard className="h-5 w-5 text-indigo-400" />
              </div>

              <div className="space-y-2.5 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Subtotal</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(summary.subtotal)}
                  </span>
                </div>
                {summary.savings > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount Saved</span>
                    <span className="mh-num font-mono">
                      - {formatAmount(summary.savings)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-400">
                  <span>Handling Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(order.handlingFee)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(order.deliveryPartnerFee)}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Platform Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    {formatAmount(order.platformFee)}
                  </span>
                </div>

                <Separator className="my-2 bg-foreground/[0.08]" />

                <div className="flex items-baseline justify-between pt-1">
                  <span className="font-semibold text-foreground">Total Paid</span>
                  <span className="mh-num font-mono text-2xl font-semibold text-foreground">
                    {formatAmount(order.toPay)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </section>
      </div>
    </main>
  );
}
