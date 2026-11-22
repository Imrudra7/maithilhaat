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
    on: (event: string, callback: (response: any) => void) => void;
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
 * Safely closes any existing Razorpay modal and purges leftover DOM iframe containers.
 * Prevents "This browser is not supported" error triggered by stale checkout instances or mutated contentWindow.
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

    if (typeof document !== "undefined") {
        try {
            const staleElements = document.querySelectorAll(
                ".razorpay-container, .razorpay-backdrop, iframe[name^='razorpay']"
            );
            staleElements.forEach((el) => {
                try {
                    el.remove();
                } catch {
                    // ignore removal errors
                }
            });
        } catch (e) {
            console.warn("Error cleaning up stale Razorpay elements:", e);
        }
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
            if (window.Razorpay) {
                resolve(true);
                return;
            }
            existingScript.addEventListener("load", () => resolve(true));
            existingScript.addEventListener("error", () => resolve(false));
            setTimeout(() => {
                if (window.Razorpay) {
                    resolve(true);
                }
            }, 300);
            return;
        }

        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
    });
}

export async function openRazorpay(
    payment: PaymentResponse,
    onSuccess: () => void,
    prefill?: RazorpayCustomerPrefill
) {
    // 1. Purge any prior modal or iframe to prevent contentWindow corruption
    cleanupRazorpay();

    const isLoaded = await loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
        throw new Error("Razorpay checkout SDK failed to load. Please check your internet connection.");
    }

    const razorpayKey = payment.razorpayKey;
    if (!razorpayKey) {
        throw new Error("Razorpay Key is missing from payment details.");
    }

    return new Promise<void>((resolve, reject) => {
        let isSettled = false;

        const handleSuccess = async (response: RazorpaySuccessResponse) => {
            if (isSettled) return;
            isSettled = true;
            try {
                await paymentService.verifyPayment({
                    paymentId: payment.paymentId,
                    providerOrderId: response.razorpay_order_id,
                    providerPaymentId: response.razorpay_payment_id,
                    providerSignature: response.razorpay_signature,
                }, crypto.randomUUID());

                cleanupRazorpay();
                onSuccess();
                resolve();
            } catch (error) {
                cleanupRazorpay();
                reject(error);
            }
        };

        const handleDismiss = () => {
            if (isSettled) return;
            isSettled = true;
            cleanupRazorpay();
            console.log("Payment modal dismissed");
            resolve();
        };

        const handleFailure = (response: any) => {
            if (isSettled) return;
            isSettled = true;
            cleanupRazorpay();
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
            cleanupRazorpay();
            reject(err);
        }
    });
}
