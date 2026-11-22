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
        const existingScript = document.querySelector('script[src="https://checkout.razorpay.com/v1/checkout.js"]');
        if (existingScript) {
            existingScript.addEventListener("load", () => resolve(true));
            existingScript.addEventListener("error", () => resolve(false));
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
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded || !window.Razorpay) {
        throw new Error("Razorpay checkout SDK failed to load. Please check your internet connection.");
    }

    const razorpayKey = payment.razorpayKey;
    if (!razorpayKey) {
        throw new Error("Razorpay Key is missing from payment details.");
    }

    return new Promise<void>((resolve, reject) => {
        const options: RazorpayOptions = {
            key: razorpayKey,

            amount: Math.round(payment.amount * 100),

            currency: payment.currency || "INR",

            order_id: payment.gatewayOrderId,

            name: "MaithilHaat",

            description: "Mithila craft order payment",

            image: `${window.location.origin}/maithilhaat-razorpay-logo.svg`,

            prefill,

            notes: {
                brand: "MaithilHaat",
                orderId: payment.orderId,
                gateway: payment.gateway,
            },

            handler: async function (response) {
                try {
                    await paymentService.verifyPayment({
                        paymentId: payment.paymentId,

                        providerOrderId: response.razorpay_order_id,

                        providerPaymentId: response.razorpay_payment_id,

                        providerSignature: response.razorpay_signature,
                    }, crypto.randomUUID());

                    onSuccess();
                    resolve();
                } catch (error) {
                    reject(error);
                }
            },

            modal: {
                ondismiss: function () {
                    console.log("Payment modal dismissed");
                    resolve();
                },
                escape: true,
                backdropclose: false,
            },

            theme: {
                color: "#2B1710",
            },
        };

        const razorpay = new window.Razorpay(options);

        razorpay.on("payment.failed", function (response: any) {
            console.error("Payment failed:", response.error);
            reject(new Error(response.error?.description || "Payment failed. Please try again."));
        });

        razorpay.open();
    });
}
