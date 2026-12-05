import { PaymentResponse, paymentService } from "@/lib/services/payment-service";

interface RazorpaySuccessResponse {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
}

interface RazorpayOptions {
    key: string;
    amount: number;
    currency: string;
    order_id: string;
    name: string;
    description: string;
    image?: string;
    prefill?: {
        name?: string;
        contact?: string;
        email?: string;
    };
    notes?: Record<string, string>;
    handler: (response: RazorpaySuccessResponse) => Promise<void>;
    modal: {
        ondismiss: () => void;
        escape?: boolean;
        backdropclose?: boolean;
    };
    theme: {
        color: string;
    };
}

interface RazorpayInstance {
    open: () => void;
    close?: () => void;
    on: (event: string, callback: (response: RazorpayFailureResponse) => void) => void;
}

interface RazorpayFailureResponse {
    error?: {
        description?: string;
        code?: string;
        reason?: string;
    };
}

declare global {
    interface Window {
        Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
    }
}

interface RazorpayCustomerPrefill {
    name?: string;
    contact?: string;
    email?: string;
}

let activeRazorpayInstance: RazorpayInstance | null = null;

/**
 * Safely closes an open Razorpay modal instance without removing Razorpay's
 * singleton `.razorpay-container` or iframe from the DOM (removing those
 * detaches Razorpay's cached container and causes `contentWindow === null`,
 * triggering "This browser is not supported").
 */
export function cleanupRazorpay() {
    if (activeRazorpayInstance) {
        try {
            activeRazorpayInstance.close?.();
        } catch (e) {
            console.warn("Could not close active Razorpay instance:", e);
        }
        activeRazorpayInstance = null;
    }
}

function loadRazorpayScript(): Promise<boolean> {
    return new Promise((resolve) => {
        if (typeof window === "undefined") {
            resolve(false);
            return;
        }

        if (window.Razorpay) {
            resolve(true);
            return;
        }

        const existingScript = document.querySelector<HTMLScriptElement>(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
        );

        if (existingScript) {
            let done = false;
            const finish = (ok: boolean) => {
                if (done) return;
                done = true;
                resolve(ok);
            };

            existingScript.addEventListener("load", () => finish(Boolean(window.Razorpay)), { once: true });
            existingScript.addEventListener("error", () => finish(false), { once: true });

            const pollInterval = setInterval(() => {
                if (window.Razorpay) {
                    clearInterval(pollInterval);
                    finish(true);
                }
            }, 100);

            setTimeout(() => {
                clearInterval(pollInterval);
                finish(Boolean(window.Razorpay));
            }, 8000);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => resolve(Boolean(window.Razorpay));
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

export type RazorpayCheckoutResult =
    | { status: "verified" }
    | { status: "dismissed" };

export async function openRazorpay(
    payment: PaymentResponse,
    onSuccess?: () => void,
    prefill?: RazorpayCustomerPrefill
): Promise<RazorpayCheckoutResult> {
    cleanupRazorpay();

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
        throw new Error("Razorpay checkout SDK failed to load. Please check your internet connection.");
    }

    const razorpayKey = payment.razorpayKey;
    if (!razorpayKey) {
        throw new Error("Razorpay Key is missing from payment details.");
    }

    return new Promise<RazorpayCheckoutResult>((resolve, reject) => {
        let isSettled = false;

        const handleSuccess = async (response: RazorpaySuccessResponse) => {
            if (isSettled) return;
            isSettled = true;
            activeRazorpayInstance = null;
            try {
                await paymentService.verifyPayment({
                    paymentId: payment.paymentId,
                    providerOrderId: response.razorpay_order_id,
                    providerPaymentId: response.razorpay_payment_id,
                    providerSignature: response.razorpay_signature,
                }, crypto.randomUUID());

                onSuccess?.();
                resolve({ status: "verified" });
            } catch {
                try {
                    const latest = await paymentService.getPaymentByOrder(payment.orderId);
                    if (latest?.status === "PAYMENT_SUCCESS") {
                        onSuccess?.();
                        resolve({ status: "verified" });
                        return;
                    }
                } catch {
                    // Fallback check failed; surface verification error cleanly
                }
                const verifyError = new Error(
                    "Payment received, but confirmation is taking longer. Please check your Orders page before retrying."
                ) as Error & { stage?: string };
                verifyError.stage = "verify";
                reject(verifyError);
            }
        };

        const handleDismiss = () => {
            if (isSettled) return;
            isSettled = true;
            activeRazorpayInstance = null;
            resolve({ status: "dismissed" });
        };

        const handleFailure = (response: RazorpayFailureResponse) => {
            if (isSettled) return;
            isSettled = true;
            activeRazorpayInstance = null;
            console.error("Payment failed:", response?.error);
            reject(new Error(response?.error?.description || "Payment failed. Please try again."));
        };

        const options: RazorpayOptions = {
            key: razorpayKey,
            amount: Math.round(payment.amount * 100),
            currency: payment.currency || "INR",
            order_id: payment.gatewayOrderId,
            name: "MaithilHaat",
            description: "Mithila craft order payment",
            prefill,
            notes: {
                brand: "MaithilHaat",
                orderId: payment.orderId,
                gateway: payment.gateway,
            },
            handler: handleSuccess,
            modal: {
                ondismiss: handleDismiss,
                escape: true,
                backdropclose: false,
            },
            theme: {
                color: "#2B1710",
            },
        };

        try {
            const razorpay = new window.Razorpay(options);
            activeRazorpayInstance = razorpay;

            razorpay.on("payment.failed", handleFailure);

            razorpay.open();
        } catch (err) {
            activeRazorpayInstance = null;
            reject(err);
        }
    });
}
