
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

const API_BASE_URL = process.env.NEXT_PUBLIC_GATEWAY_URL;

export default function PaymentReturnPage() {
    const router = useRouter();
    const searchParams = useSearchParams();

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

        const checkPayment = async () => {
            console.log("BASE: ", API_BASE_URL);
            console.log(`Checking payment status for order: ${orderId}, Attempt: ${attempts + 1}`);
            try {
                const response = await fetch(
                    `${API_BASE_URL}/payment/api/order/${orderId}`,
                    {
                        method: "GET",
                        credentials: "include",
                        cache: "no-store"
                    }
                );

                if (!response.ok) {
                    throw new Error("Unable to fetch payment status");
                }

                const result = await response.json();

                // Adjust this path if your API wrapper differs.
                const payment = result.data;

                if (stopped) return;

                if (payment.status === "PAYMENT_SUCCESS") {
                    setMessage("Payment successful! Redirecting...");
                    router.replace(`/orders/${orderId}`);
                    return;
                }

                if (
                    payment.status === "EXPIRED" ||
                    payment.status === "PAYMENT_FAILED"
                ) {
                    setError(true);
                    setMessage("Payment was not completed.");
                    return;
                }

                attempts++;

                if (attempts >= 30) {
                    setMessage(
                        "Payment confirmation is taking longer. Please check your order status."
                    );
                    return;
                }

                setMessage("Waiting for payment confirmation...");
                setTimeout(checkPayment, 2000);

            } catch (err) {
                if (!stopped) {
                    setMessage("Unable to verify payment. Please try again.");
                }
            }
        };

        checkPayment();

        return () => {
            stopped = true;
        };
    }, [searchParams, router]);

    return (
        <main className="min-h-screen flex items-center justify-center p-6">
            <div className="text-center">
                <h1 className="text-2xl font-semibold">
                    {error ? "Payment Status" : "Verifying Payment"}
                </h1>

                <p className="mt-3 text-gray-600">{message}</p>
            </div>
        </main>
    );
}
