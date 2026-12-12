"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cartService } from "@/lib/services/cart-service";

const API_BASE_URL = process.env.NEXT_PUBLIC_GATEWAY_URL;

function PaymentReturnContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const orderIdParam = searchParams.get("client_order_id");
  const [message, setMessage] = useState("Verifying your payment...");
  const [error, setError] = useState(false);

  useEffect(() => {
    const orderId = searchParams.get("client_order_id");

    if (!orderId) {
      setError(true);
      setMessage("Invalid payment return. Order ID missing.");
      return;
    }

    let stopped = false;
    let attempts = 0;
    let timeoutId: number | undefined;

    const checkPayment = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/payment/api/order/${orderId}`, {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("Unable to fetch payment status");
        }

        const result = await response.json();
        const payment = result.data;

        if (stopped) return;

        if (payment.status === "PAYMENT_SUCCESS") {
          setMessage("Payment successful! Redirecting to your order...");
        cartService.markCartCleared();
          router.replace(`/orders/${orderId}`);
          return;
        }

        if (payment.status === "EXPIRED" || payment.status === "PAYMENT_FAILED") {
          setError(true);
          setMessage("Payment was not completed.");
          return;
        }

        attempts++;
        if (attempts >= 30) {
          setMessage("Payment confirmation is taking longer. Please check your orders.");
          return;
        }

        setMessage("Waiting for gateway confirmation...");
        timeoutId = window.setTimeout(checkPayment, 2000);
      } catch {
        if (!stopped) {
          setMessage("Unable to verify payment right now. Check Orders in a moment.");
          setError(true);
        }
      }
    };

    checkPayment();

    return () => {
      stopped = true;
      if (timeoutId) window.clearTimeout(timeoutId);
    };
  }, [searchParams, router]);

  return (
    <main className="flex min-h-[75vh] items-center justify-center bg-background px-4 py-12">
      <div className="mh-surface-elevated relative w-full max-w-md overflow-hidden rounded-2xl p-8 text-center">
        <div className="mh-accent-line absolute inset-x-0 top-0 h-px" />

        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border border-foreground/10 bg-zinc-900">
          {error ? (
            <AlertCircle className="h-7 w-7 text-red-400" />
          ) : message.includes("successful") ? (
            <CheckCircle2 className="h-7 w-7 text-emerald-400" />
          ) : (
            <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
          )}
        </div>

        <h1 className="text-xl font-semibold text-foreground">
          {error ? "Payment Verification Failed" : "Verifying Payment"}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{message}</p>

        <div className="mt-6 flex justify-center gap-3">
          <Button asChild variant="outline" size="sm">
            <Link href="/orders">View Orders</Link>
          </Button>
          {error && (
            <Button asChild size="sm">
              <Link href={orderIdParam ? `/orders/${orderIdParam}` : "/checkout"}>
                Retry Payment
              </Link>
            </Button>
          )}
        </div>
      </div>
    </main>
  );
}

export default function PaymentReturnPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[75vh] items-center justify-center bg-background">
          <Loader2 className="h-7 w-7 animate-spin text-indigo-400" />
        </div>
      }
    >
      <PaymentReturnContent />
    </Suspense>
  );
}
