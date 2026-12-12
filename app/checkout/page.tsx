"use client";

import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  Loader2,
  MapPin,
  PackageCheck,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  Truck,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";
import { cartService } from "@/lib/services/cart-service";
import { userService } from "@/lib/services/user-service";
import { orderService, OrderResponse, PlaceOrderRequest } from "@/lib/services/order-service";
import { paymentService } from "@/lib/services/payment-service";
import { openRazorpay, cleanupRazorpay } from "@/lib/payment/razorpay";
import { CartResponse } from "@/types/cart";

function normalizePhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }
  return digits.slice(-10);
}

function parseSavedAddress(
  address: string,
  fallbackCity: string,
  fallbackPincode: string
): { city: string; postalCode: string } {
  const pinMatch = address.match(/\b(\d{6})\b/);
  const postalCode = pinMatch?.[1] || fallbackPincode.replace(/\D/g, "").slice(0, 6);

  const parts = address
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  let city = fallbackCity.trim();
  if (!city && parts.length >= 2) {
    const candidate = parts[parts.length - 2] ?? parts[parts.length - 1];
    city = candidate.replace(/\b\d{6}\b/g, "").trim();
  }
  if (!city) {
    city = "Darbhanga";
  }

  return { city, postalCode };
}

function CheckoutSkeleton() {
  return (
    <main className="min-h-screen bg-background py-8">
      <div className="container mx-auto max-w-6xl space-y-6 px-4">
        <Skeleton className="h-40 w-full rounded-2xl" />
        <div className="flex flex-col gap-6 lg:flex-row lg:gap-8">
          <div className="flex-1 space-y-6">
            <Skeleton className="h-[360px] w-full rounded-2xl" />
            <Skeleton className="h-24 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-[400px] w-full rounded-2xl lg:w-[22rem]" />
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const { isLoggedIn, isLoading: authLoading } = useAuth();

  const [cart, setCart] = useState<CartResponse | null>(null);
  const [savedAddresses, setSavedAddresses] = useState<string[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<string>("");
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);

  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [streetAddress, setStreetAddress] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("Bihar");
  const [pincode, setPincode] = useState("");
  const [existingEmail, setExistingEmail] = useState("");

  const [step, setStep] = useState<1 | 2>(1);
  const [paymentMethod, setPaymentMethod] = useState<"RAZORPAY" | "UPI" | "COD">(
    "RAZORPAY"
  );
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [isRazorpayActive, setIsRazorpayActive] = useState(false);

  const [upiPaymentWaiting, setUpiPaymentWaiting] = useState(false);
  const [upiOrderId, setUpiOrderId] = useState<string | null>(null);
  const [upiPollingMessage, setUpiPollingMessage] = useState(
    "Waiting for payment confirmation..."
  );

  const [pendingOrder, setPendingOrder] = useState<OrderResponse | null>(null);
  const [paymentNotice, setPaymentNotice] = useState<string | null>(null);
  const [cancellingPending, setCancellingPending] = useState(false);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discountAmount: number;
    message: string;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const isPlacingOrderRef = useRef(false);
  const checkoutOrderKeyRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      cleanupRazorpay();
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!isLoggedIn) {
      router.replace("/login?reason=cart&redirect=/checkout");
      return;
    }

    const loadCheckoutData = async () => {
      try {
        const [cartData, profileData, activePending] = await Promise.all([
          cartService.getCart(),
          userService.getUserProfile(),
          orderService.getActivePendingOrder().catch(() => null),
        ]);

        if (!cartData?.items || cartData.items.length === 0) {
          notify.info("Your bag is empty", {
            description: "Please add items before proceeding to checkout.",
          });
          router.replace("/cart");
          return;
        }

        setCart(cartData);
        setFullName(profileData.fullName ?? "");
        setPhoneNumber(profileData.phoneNumber ?? "");
        setExistingEmail(profileData.email ?? "");
        const addrs = (profileData.addresses ?? []).filter((a) => a.trim().length > 0);
        setSavedAddresses(addrs);
        if (addrs.length > 0) {
          setSelectedAddress(addrs[0]);
        } else {
          setShowNewAddressForm(true);
        }

        if (activePending?.orderId) {
          setPendingOrder(activePending);
          setPaymentNotice(
            `You have an unpaid checkout session (Order #${activePending.orderId.slice(0, 8).toUpperCase()}). Retrying or switching payment method will reuse this order — no duplicate order will be created.`
          );
        }
      } catch (error) {
        console.error("Failed to load checkout data:", error);
        notify.error("Could not prepare checkout", {
          description: "Please reload and try again.",
        });
      } finally {
        setLoading(false);
      }
    };

    loadCheckoutData();
  }, [authLoading, isLoggedIn, router]);

  useEffect(() => {
    if (!upiPaymentWaiting || !upiOrderId) return;

    let cancelled = false;
    let attempts = 0;

    const poll = async () => {
      if (cancelled) return;
      attempts++;
      try {
        const payment = await paymentService.getPaymentByOrder(upiOrderId);
        if (cancelled) return;

        if (payment.status === "PAYMENT_SUCCESS") {
          setUpiPollingMessage("Payment confirmed! Redirecting to order details...");
          notify.success("UPI Payment Confirmed");
        cartService.markCartCleared();
          router.replace(`/orders/${upiOrderId}`);
          return;
        }

        if (payment.status === "EXPIRED" || payment.status === "PAYMENT_FAILED") {
          setUpiPaymentWaiting(false);
          notify.error("UPI Payment Failed", {
            description: "The payment session expired or did not complete.",
          });
          return;
        }

        if (attempts >= 40) {
          setUpiPollingMessage(
            "Verification is taking slightly longer. You can check status inside Orders."
          );
          return;
        }
      } catch (err) {
        console.warn("UPI status poll retry:", err);
      }

      if (!cancelled) {
        window.setTimeout(poll, 3000);
      }
    };

    const timer = window.setTimeout(poll, 2500);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [upiPaymentWaiting, upiOrderId, router]);

  const handleAddNewAddress = async () => {
    const cleanName = fullName.trim();
    const cleanPhone = normalizePhoneNumber(phoneNumber);
    const cleanStreet = streetAddress.trim();
    const cleanCity = city.trim();
    const cleanPincode = pincode.replace(/\D/g, "");

    if (!cleanName) {
      notify.warning("Contact name required");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      notify.warning("Valid 10-digit Indian mobile number required");
      return;
    }
    if (!cleanStreet || !cleanCity) {
      notify.warning("Street address and city are required");
      return;
    }
    if (!/^\d{6}$/.test(cleanPincode)) {
      notify.warning("Valid 6-digit pincode required");
      return;
    }

    const cleanState = stateName.trim() || "Bihar";
    const formattedAddress = `${cleanStreet}, ${cleanCity}, ${cleanState} - ${cleanPincode}`;
    const updatedAddresses = [formattedAddress, ...savedAddresses];

    setSubmitLoading(true);
    try {
      await userService.updateUserProfile({
        fullName: cleanName,
        email: existingEmail,
        phoneNumber: cleanPhone,
        addresses: updatedAddresses,
      });
      setSavedAddresses(updatedAddresses);
      setSelectedAddress(formattedAddress);
      setPhoneNumber(cleanPhone);
      setShowNewAddressForm(false);
      setStep(2);
      notify.success("Address saved & selected");
    } catch (error) {
      console.error("Failed to save address:", error);
      notify.error("Could not save address to profile");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handlePlaceOrder = async () => {
    if (isPlacingOrderRef.current) return;

    const cleanName = fullName.trim();
    const cleanPhone = normalizePhoneNumber(phoneNumber);

    if (!cleanName) {
      notify.warning("Contact name required");
      setStep(1);
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      notify.warning("Valid 10-digit Indian mobile number required");
      setStep(1);
      return;
    }

    let orderAddressPayload: PlaceOrderRequest;

    if (showNewAddressForm || savedAddresses.length === 0) {
      const cleanStreet = streetAddress.trim();
      const cleanCity = city.trim();
      const cleanPincode = pincode.replace(/\D/g, "");

      const cleanState = stateName.trim() || "Bihar";

      if (!cleanStreet || !cleanCity || !/^\d{6}$/.test(cleanPincode)) {
        notify.warning("Complete shipping address & 6-digit pincode required");
        setStep(1);
        return;
      }

      orderAddressPayload = {
        fullName: cleanName,
        phoneNumber: cleanPhone,
        addressLine1: cleanStreet,
        city: cleanCity,
        state: cleanState,
        country: "India",
        postalCode: cleanPincode,
      };
    } else {
      const parsed = parseSavedAddress(selectedAddress, city, pincode);

      if (!selectedAddress.trim() || !/^\d{6}$/.test(parsed.postalCode)) {
        notify.warning("Valid 6-digit pincode required", {
          description:
            "Your selected address does not include a 6-digit pincode. Enter a pincode or add a new address.",
        });
        setStep(1);
        return;
      }

      orderAddressPayload = {
        fullName: cleanName,
        phoneNumber: cleanPhone,
        addressLine1: selectedAddress.trim(),
        city: parsed.city,
        state: stateName.trim() || "Bihar",
        country: "India",
        postalCode: parsed.postalCode,
      };
    }

    isPlacingOrderRef.current = true;

    const paymentWindow =
      paymentMethod === "UPI" ? window.open("about:blank", "_blank") : null;

    if (paymentMethod === "UPI" && !paymentWindow) {
      isPlacingOrderRef.current = false;
      notify.warning("Popup blocked", {
        description: "Please allow popups for MaithilHaat and try again.",
      });
      return;
    }

    setSubmitLoading(true);
    setPaymentNotice(null);
    let currentOrderId: string | null = pendingOrder?.orderId ?? null;

    try {
      if (pendingOrder?.orderId) {
        orderAddressPayload.pendingOrderId = pendingOrder.orderId;
      }
      if (appliedCoupon?.code) {
        orderAddressPayload.couponCode = appliedCoupon.code;
      }
      if (!checkoutOrderKeyRef.current) {
        checkoutOrderKeyRef.current = crypto.randomUUID();
      }
      const order = await orderService.placeOrder(
        orderAddressPayload,
        checkoutOrderKeyRef.current
      );
      currentOrderId = order.orderId;
      // Persist immediately so any payment failure/dismiss/retry reuses this exact orderId
      setPendingOrder(order);

      const paymentKey = crypto.randomUUID();

      if (paymentMethod === "UPI") {
        const payment = await paymentService.createPaymentUPIGateway(
          { orderId: order.orderId },
          paymentKey
        );

        const paymentUrl = payment.upiPaymentResponse?.paymentUrl;
        if (!paymentUrl) {
          throw new Error("Payment URL was not received from gateway.");
        }

        paymentWindow!.location.replace(paymentUrl);
        setUpiOrderId(order.orderId);
        setUpiPollingMessage("Waiting for payment confirmation...");
        setUpiPaymentWaiting(true);
      } else if (paymentMethod === "RAZORPAY") {
        const payment = await paymentService.createPayment(
          { orderId: order.orderId },
          paymentKey
        );

        setSubmitLoading(false);
        setIsRazorpayActive(true);

        try {
          const rzpResult = await openRazorpay(
            payment,
            () => {
              setSubmitLoading(true);
              checkoutOrderKeyRef.current = null;
              setPendingOrder(null);
              cartService.markCartCleared();
        router.push(`/orders/${order.orderId}`);
            },
            {
              name: fullName || "MaithilHaat Customer",
              contact: phoneNumber,
            }
          );

          if (rzpResult.status === "dismissed") {
            const shortId = order.orderId.slice(0, 8).toUpperCase();
            setPaymentNotice(
              `Razorpay window closed before completing payment for Order #${shortId}. Click below to retry Razorpay or switch to UPI — no duplicate order was created.`
            );
            notify.warning("Payment not completed", {
              description: "You can retry Razorpay or switch to UPI on the same order.",
            });
          }
        } finally {
          setIsRazorpayActive(false);
        }
      } else {
        await paymentService.createCodPayment({ orderId: order.orderId }, paymentKey);
        checkoutOrderKeyRef.current = null;
        setPendingOrder(null);
        notify.success("Order confirmed", {
          description: "Cash on Delivery order has been confirmed successfully.",
        });
        cartService.markCartCleared();
        router.push(`/orders/${order.orderId}`);
      }
    } catch (error: unknown) {
      if (paymentWindow && !paymentWindow.closed) {
        paymentWindow.close();
      }
      setUpiPaymentWaiting(false);
      console.error("Error processing order:", error);

      const errStage =
        error && typeof error === "object" && "stage" in error
          ? (error as { stage?: string }).stage
          : undefined;

      if (errStage === "verify" && currentOrderId) {
        try {
          const latest = await paymentService.getPaymentByOrder(currentOrderId);
          if (latest?.status === "PAYMENT_SUCCESS") {
            checkoutOrderKeyRef.current = null;
            setPendingOrder(null);
            notify.success("Payment verified & order confirmed!");
          cartService.markCartCleared();
            router.push(`/orders/${currentOrderId}`);
            return;
          }
        } catch {
          // Proceed with verification warning below
        }
      }

      const apiMessage =
        error && typeof error === "object" && "response" in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data
              ?.message
          : error instanceof Error
          ? error.message
          : undefined;

      if (errStage === "verify") {
        setPaymentNotice(
          apiMessage ||
            "Your payment was submitted, but confirmation is still syncing. Check Orders before retrying."
        );
        notify.warning("Verifying your payment", {
          description:
            apiMessage ||
            "If money was deducted, your order will update automatically in Orders.",
        });
      } else {
        setPaymentNotice(
          apiMessage ||
            "Payment gateway could not be started. Your order attempt is safely held — retry below or switch gateway without creating a duplicate."
        );
        notify.error("Payment did not start", {
          description:
            apiMessage ||
            "Please retry or switch payment method. If money was deducted, check Orders.",
        });
      }
    } finally {
      setSubmitLoading(false);
      isPlacingOrderRef.current = false;
    }
  };

  const handleCancelPendingOrder = async () => {
    if (!pendingOrder?.orderId || cancellingPending) return;
    setCancellingPending(true);
    try {
      await orderService.cancelOrder(pendingOrder.orderId);
      setPendingOrder(null);
      setPaymentNotice(null);
      setUpiPaymentWaiting(false);
      setUpiOrderId(null);
      checkoutOrderKeyRef.current = null;
      notify.info("Pending attempt cancelled", {
        description: "Held stock has been released.",
      });
    } catch (err) {
      console.error("Cancel pending checkout failed:", err);
      notify.error("Could not cancel pending order attempt");
    } finally {
      setCancellingPending(false);
    }
  };

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = couponInput.trim().toUpperCase();
    if (!trimmed) return;
    setCouponLoading(true);
    setCouponError(null);
    try {
      const res = await cartService.validateCoupon(trimmed, discountedSubtotal);
      setAppliedCoupon({
        code: res.code,
        discountAmount: Number(res.discountAmount ?? 0),
        message: res.message,
      });
      setCouponInput("");
      checkoutOrderKeyRef.current = null;
      notify.success(res.message || `Coupon ${res.code} applied!`);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Invalid or expired coupon code";
      setCouponError(msg);
      notify.error(msg);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponError(null);
    checkoutOrderKeyRef.current = null;
  };

  const itemsCount = cart?.items?.length ?? 0;
  const subtotal = Number(cart?.itemTotalAmount ?? 0);
  const discountedSubtotal = Number(cart?.discountedItemTotalAmount ?? 0);
  const handlingFee = Number(cart?.handlingFee ?? 0);
  const deliveryFee = Number(cart?.deliveryPartnerFee ?? 0);
  const platformFee = Number(cart?.platformFee ?? 0);
  const couponDiscount = appliedCoupon ? Number(appliedCoupon.discountAmount) : 0;
  const totalPayable = Math.max(0, Number(cart?.toPay ?? 0) - couponDiscount);
  const savings = Math.max(0, subtotal - discountedSubtotal);

  if (authLoading || loading) {
    return <CheckoutSkeleton />;
  }

  return (
    <main className="min-h-screen bg-background py-6 sm:py-10">
      {upiPaymentWaiting && (
        <div className="container mx-auto mb-5 max-w-6xl px-3 sm:px-4">
          <div className="flex flex-col items-center justify-between gap-3 rounded-2xl border border-indigo-500/30 bg-indigo-500/10 p-4 text-center backdrop-blur-xl sm:flex-row sm:text-left">
            <div className="flex items-center gap-3">
              <Loader2 className="h-5 w-5 shrink-0 animate-spin text-indigo-400" />
              <div>
                <p className="text-sm font-semibold text-foreground">
                  Waiting for your UPI payment
                </p>
                <p className="text-xs text-zinc-300">
                  Complete payment in the newly opened tab. {upiPollingMessage}
                </p>
              </div>
            </div>
            {upiOrderId && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => router.push(`/orders/${upiOrderId}`)}
              >
                Check Order Status
              </Button>
            )}
          </div>
        </div>
      )}

      {submitLoading && !isRazorpayActive && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/80 px-4 backdrop-blur-md">
          <div className="mh-surface-elevated flex w-full max-w-sm flex-col items-center rounded-2xl p-6 text-center">
            <Loader2 className="h-8 w-8 animate-spin text-indigo-400" />
            <h2 className="mt-4 text-lg font-semibold text-foreground">
              Processing payment
            </h2>
            <p className="mt-1.5 text-sm text-zinc-400">
              Please wait while we verify your payment and confirm the order.
            </p>
          </div>
        </div>
      )}

      <div className="container mx-auto max-w-6xl space-y-6 px-3 sm:px-4">
        {/* Stepper Header */}
        <section className="mh-surface-elevated relative overflow-hidden rounded-2xl p-5 sm:p-7">
          <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
                <Sparkles className="h-3.5 w-3.5" />
                Encrypted Checkout
              </div>
              <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                Finalize your order
              </h1>
              <p className="mt-1.5 max-w-xl text-sm text-zinc-400">
                Confirm delivery destination and select your preferred payment gateway.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {[
                { label: "Address", Icon: MapPin, active: step >= 1 },
                { label: "Payment", Icon: CreditCard, active: step >= 2 },
                { label: "Review", Icon: PackageCheck, active: true },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`min-w-0 rounded-xl border px-2 py-2 text-center sm:px-3 sm:py-2.5 ${
                    item.active
                      ? "border-indigo-500/30 bg-indigo-500/10 text-indigo-200"
                      : "border-foreground/[0.08] bg-zinc-900/60 text-zinc-500"
                  }`}
                >
                  <item.Icon className="mx-auto h-4 w-4" />
                  <p className="mt-1 truncate font-mono text-[9px] uppercase tracking-wider sm:mt-1.5 sm:text-[10px]">
                    {item.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-8">
          {/* LEFT: Steps */}
          <div className="flex-1 space-y-5">
            {/* STEP 1 */}
            <section
              className={`rounded-2xl border p-5 transition-opacity sm:p-6 ${
                step === 1
                  ? "border-indigo-500/30 bg-zinc-900/75"
                  : "border-foreground/[0.08] bg-zinc-900/40 opacity-75"
              }`}
            >
              <div className="mb-5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-semibold ${
                      step >= 1
                        ? "bg-indigo-500 text-white"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    1
                  </span>
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <MapPin className="h-4 w-4 text-indigo-400" />
                    Shipping Address
                  </h2>
                </div>

                {step > 1 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setStep(1)}
                    className="text-indigo-300"
                  >
                    Change
                  </Button>
                )}
              </div>

              {step === 1 && (
                <div className="space-y-5">
                  {!showNewAddressForm && savedAddresses.length > 0 && (
                    <div className="space-y-4">
                      <RadioGroup
                        value={selectedAddress}
                        onValueChange={setSelectedAddress}
                        className="grid gap-3"
                      >
                        {savedAddresses.map((addr, idx) => (
                          <Label
                            key={idx}
                            className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                              selectedAddress === addr
                                ? "border-indigo-500/50 bg-indigo-500/10"
                                : "border-foreground/[0.08] bg-zinc-950/60 hover:border-foreground/20"
                            }`}
                          >
                            <RadioGroupItem value={addr} className="mt-0.5" />
                            <div className="flex flex-col gap-1">
                              <span className="font-mono text-[11px] uppercase tracking-wider text-indigo-300">
                                Saved Address #{idx + 1}
                              </span>
                              <span className="text-sm font-normal leading-relaxed text-zinc-200">
                                {addr}
                              </span>
                            </div>
                          </Label>
                        ))}
                      </RadioGroup>

                      <div className="grid grid-cols-1 gap-4 rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-4 sm:grid-cols-2">
                        <div className="space-y-1.5">
                          <Label className="font-mono text-[11px] uppercase text-zinc-400">
                            Recipient Name
                          </Label>
                          <Input
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="Enter full name"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label className="font-mono text-[11px] uppercase text-zinc-400">
                            Mobile Number
                          </Label>
                          <Input
                            value={phoneNumber}
                            onChange={(e) => setPhoneNumber(e.target.value)}
                            placeholder="10-digit mobile (starts with 6-9)"
                          />
                        </div>
                        {selectedAddress && !/\b\d{6}\b/.test(selectedAddress) && (
                          <div className="space-y-1.5 sm:col-span-2">
                            <Label className="font-mono text-[11px] uppercase text-amber-300">
                              6-Digit Pincode (Required)
                            </Label>
                            <Input
                              value={pincode}
                              onChange={(e) => setPincode(e.target.value)}
                              placeholder="Enter 6-digit pincode"
                            />
                          </div>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setShowNewAddressForm(true)}
                        className="w-full border-dashed border-foreground/15"
                      >
                        <Plus className="h-4 w-4" /> Add New Address
                      </Button>

                      <Button
                        type="button"
                        size="lg"
                        onClick={() => {
                          const cleanPhone = normalizePhoneNumber(phoneNumber);
                          if (!fullName.trim()) {
                            notify.warning("Contact name required");
                            return;
                          }
                          if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
                            notify.warning("Valid 10-digit Indian mobile required");
                            return;
                          }
                          const parsed = parseSavedAddress(
                            selectedAddress,
                            city,
                            pincode
                          );
                          if (!/^\d{6}$/.test(parsed.postalCode)) {
                            notify.warning("Valid 6-digit pincode required");
                            return;
                          }
                          setPhoneNumber(cleanPhone);
                          setStep(2);
                        }}
                        className="h-12 w-full rounded-xl"
                        disabled={!selectedAddress}
                      >
                        Deliver to Selected Address
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  )}

                  {(showNewAddressForm || savedAddresses.length === 0) && (
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-4 sm:p-5 md:grid-cols-2">
                      <h3 className="md:col-span-2 font-mono text-xs uppercase tracking-wider text-indigo-300">
                        Add New Delivery Address
                      </h3>

                      <div className="space-y-1.5">
                        <Label className="font-mono text-[11px] uppercase text-zinc-400">
                          Contact Name
                        </Label>
                        <Input
                          value={fullName}
                          onChange={(e) => setFullName(e.target.value)}
                          placeholder="Full name"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="font-mono text-[11px] uppercase text-zinc-400">
                          Mobile Number
                        </Label>
                        <Input
                          value={phoneNumber}
                          onChange={(e) => setPhoneNumber(e.target.value)}
                          placeholder="10-digit mobile"
                        />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <Label className="font-mono text-[11px] uppercase text-zinc-400">
                          Street Address / Landmark
                        </Label>
                        <Input
                          value={streetAddress}
                          onChange={(e) => setStreetAddress(e.target.value)}
                          placeholder="House no., Flat, Street, Locality"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="font-mono text-[11px] uppercase text-zinc-400">
                          City
                        </Label>
                        <Input
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="City"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label className="font-mono text-[11px] uppercase text-zinc-400">
                          State
                        </Label>
                        <Input
                          value={stateName}
                          onChange={(e) => setStateName(e.target.value)}
                          placeholder="State (e.g., Bihar)"
                        />
                      </div>

                      <div className="space-y-1.5 md:col-span-2">
                        <Label className="font-mono text-[11px] uppercase text-zinc-400">
                          Pincode
                        </Label>
                        <Input
                          value={pincode}
                          onChange={(e) => setPincode(e.target.value)}
                          placeholder="6-digit pincode"
                        />
                      </div>

                      <div className="mt-2 flex flex-col gap-3 md:col-span-2 sm:flex-row">
                        {savedAddresses.length > 0 && (
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setShowNewAddressForm(false)}
                            className="flex-1"
                          >
                            Cancel
                          </Button>
                        )}
                        <Button
                          type="button"
                          onClick={handleAddNewAddress}
                          disabled={submitLoading || isRazorpayActive}
                          className="flex-[2]"
                        >
                          {submitLoading
                            ? "Saving Address..."
                            : "Save & Continue"}
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* STEP 2 */}
            <section
              className={`rounded-2xl border p-5 transition-opacity sm:p-6 ${
                step === 2
                  ? "border-indigo-500/30 bg-zinc-900/75"
                  : "border-foreground/[0.08] bg-zinc-900/40 opacity-75"
              }`}
            >
              <div className="mb-5 flex items-center gap-3">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-lg font-mono text-sm font-semibold ${
                    step === 2
                      ? "bg-indigo-500 text-white"
                      : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  2
                </span>
                <h2 className="text-lg font-semibold text-foreground">
                  Payment Method
                </h2>
              </div>

              {step === 2 && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-3.5">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                      Delivering to
                    </span>
                    <p className="mt-1 text-sm text-zinc-200">
                      {selectedAddress || `${streetAddress}, ${city}`}
                    </p>
                  </div>

                  <RadioGroup
                    value={paymentMethod}
                    onValueChange={(val) =>
                      setPaymentMethod(val as "RAZORPAY" | "COD" | "UPI")
                    }
                    className="grid gap-3"
                  >
                    <Label
                      htmlFor="razorpay"
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors ${
                        paymentMethod === "RAZORPAY"
                          ? "border-indigo-500/60 bg-indigo-500/12"
                          : "border-foreground/[0.08] bg-zinc-950/60 hover:border-foreground/20"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="RAZORPAY" id="razorpay" />
                        <div>
                          <span className="block text-sm font-semibold text-foreground">
                            Razorpay Online Payment
                          </span>
                          <span className="text-xs font-normal text-zinc-400">
                            UPI, Cards, Net Banking, Wallets
                          </span>
                        </div>
                      </div>
                      <CreditCard className="h-5 w-5 text-indigo-400" />
                    </Label>

                    <Label
                      htmlFor="upi"
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors ${
                        paymentMethod === "UPI"
                          ? "border-indigo-500/60 bg-indigo-500/12"
                          : "border-foreground/[0.08] bg-zinc-950/60 hover:border-foreground/20"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="UPI" id="upi" />
                        <div>
                          <span className="block text-sm font-semibold text-foreground">
                            Dedicated UPI Gateway
                          </span>
                          <span className="text-xs font-normal text-zinc-400">
                            Pay using instant UPI QR or UPI intent
                          </span>
                        </div>
                      </div>
                      <CreditCard className="h-5 w-5 text-emerald-400" />
                    </Label>

                    <Label
                      htmlFor="cod"
                      className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition-colors ${
                        paymentMethod === "COD"
                          ? "border-indigo-500/60 bg-indigo-500/12"
                          : "border-foreground/[0.08] bg-zinc-950/60 hover:border-foreground/20"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <RadioGroupItem value="COD" id="cod" />
                        <div>
                          <span className="block text-sm font-semibold text-foreground">
                            Cash on Delivery
                          </span>
                          <span className="text-xs font-normal text-zinc-400">
                            Pay via cash or UPI upon doorstep arrival
                          </span>
                        </div>
                      </div>
                      <Truck className="h-5 w-5 text-zinc-400" />
                    </Label>
                  </RadioGroup>

                  {paymentNotice && (
                    <div className="flex flex-col gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-start gap-2.5 text-xs leading-5 text-amber-200">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                        <span>{paymentNotice}</span>
                      </div>
                      {pendingOrder && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handleCancelPendingOrder}
                          disabled={cancellingPending || submitLoading}
                          className="shrink-0 border-amber-500/30 bg-zinc-950/60 text-amber-200 hover:bg-amber-500/15"
                        >
                          {cancellingPending ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          Discard Session
                        </Button>
                      )}
                    </div>
                  )}

                  <Button
                    type="button"
                    size="lg"
                    onClick={handlePlaceOrder}
                    disabled={submitLoading}
                    className="h-12 w-full rounded-xl text-base font-semibold"
                  >
                    {submitLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <ChevronRight className="h-4 w-4" />
                    )}
                    {submitLoading
                      ? "Processing..."
                      : isRazorpayActive
                      ? "Opening Razorpay..."
                      : pendingOrder
                      ? paymentMethod === "RAZORPAY"
                        ? `Retry ₹${totalPayable.toLocaleString()} with Razorpay`
                        : paymentMethod === "UPI"
                        ? `Retry ₹${totalPayable.toLocaleString()} via UPI`
                        : `Confirm COD Order (₹${totalPayable.toLocaleString()})`
                      : paymentMethod === "RAZORPAY"
                      ? `Pay ₹${totalPayable.toLocaleString()} with Razorpay`
                      : paymentMethod === "UPI"
                      ? `Pay ₹${totalPayable.toLocaleString()} via UPI`
                      : `Confirm COD Order (₹${totalPayable.toLocaleString()})`}
                  </Button>
                </div>
              )}
            </section>
          </div>

          {/* RIGHT: Summary */}
          <aside className="w-full lg:sticky lg:top-24 lg:w-[22rem]">
            <div className="mh-surface-elevated relative overflow-hidden rounded-2xl p-5 sm:p-6">
              <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

              <h3 className="mb-4 flex items-center gap-2 text-base font-semibold text-foreground">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <span>Order Details</span>
              </h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-zinc-400">
                  <span>Items ({itemsCount})</span>
                  <span className="mh-num font-mono text-zinc-200">
                    ₹{subtotal.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-emerald-400">
                  <span>Savings</span>
                  <span className="mh-num font-mono">- ₹{savings.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Handling Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    ₹{handlingFee.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Delivery Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    ₹{deliveryFee.toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Platform Fee</span>
                  <span className="mh-num font-mono text-zinc-200">
                    ₹{platformFee.toLocaleString()}
                  </span>
                </div>

                {appliedCoupon && couponDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span className="flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5" />
                      Coupon ({appliedCoupon.code})
                    </span>
                    <span className="mh-num font-mono">
                      - ₹{couponDiscount.toLocaleString()}
                    </span>
                  </div>
                )}

                <div className="pt-2">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Tag className="h-3.5 w-3.5" />
                        {appliedCoupon.code} applied
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveCoupon}
                        className="text-zinc-300 underline-offset-2 hover:text-foreground hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleApplyCoupon} className="flex gap-2">
                      <Input
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          if (couponError) setCouponError(null);
                        }}
                        placeholder="Promo code"
                        className="h-9 bg-zinc-950/70 text-xs uppercase tracking-wider"
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        size="sm"
                        disabled={couponLoading || !couponInput.trim()}
                        className="h-9 shrink-0 px-3 text-xs"
                      >
                        {couponLoading ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Apply"
                        )}
                      </Button>
                    </form>
                  )}
                  {couponError && (
                    <p className="mt-1.5 text-[11px] text-rose-400">{couponError}</p>
                  )}
                </div>

                <Separator className="my-2 bg-foreground/[0.08]" />

                <div className="flex items-baseline justify-between pt-1">
                  <span className="text-base font-semibold text-foreground">Payable</span>
                  <span className="mh-num font-mono text-2xl font-semibold text-foreground">
                    ₹{totalPayable.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-foreground/[0.06] bg-zinc-950/60 p-3.5">
                <p className="flex items-center gap-2 text-xs font-semibold text-zinc-200">
                  <ShieldCheck className="h-4 w-4 text-indigo-400" />
                  Idempotent Transaction Shield
                </p>
                <p className="mt-1.5 text-[11px] leading-5 text-zinc-400">
                  Order, inventory lock &amp; payment keys are deduplicated cleanly to prevent duplicate charges.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
