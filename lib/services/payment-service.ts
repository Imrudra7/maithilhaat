import apiClient from "@/lib/api-client";
import { MaithilResponse } from "@/types/common";

export interface CreatePaymentRequest {
    orderId: string;
}

export interface VerifyPaymentRequest {
    paymentId: string;
    providerOrderId: string;
    providerPaymentId: string;
    providerSignature: string;
}

export interface UPIPaymentResponse {
    providerOrderId: string;
    clientOrderId: string;
    amount: number;
    currency: string;
    status: string;
    paymentUrl: string;
    upiIntent: string;
    expiresAt: string;
}

export interface PaymentResponse {
    paymentId: string;
    orderId: string;
    userId?: string;

    amount: number;
    currency: string;
    status: string;

    gateway: string;

    // Razorpay specific
    razorpayKey?: string;
    gatewayOrderId: string;
    gatewayPaymentId?: string;

    // UPI Gateway specific
    upiPaymentResponse?: UPIPaymentResponse;

    createdAt?: string;
    updatedAt?: string;
}

class PaymentService {

    async createPayment(
        request: CreatePaymentRequest,
        idempotencyKey: string
    ): Promise<PaymentResponse> {

        const response = await apiClient.post<
            MaithilResponse<PaymentResponse>
        >(
            "/payment/api",
            request,
            {
                headers: {
                    "Idempotency-Key": idempotencyKey
                }
            }
        );

        return response.data.data;
    }

    async createPaymentUPIGateway(
        request: CreatePaymentRequest,
        idempotencyKey: string
    ): Promise<PaymentResponse> {

        const response = await apiClient.post<
            MaithilResponse<PaymentResponse>
        >(
            "/payment/api/upi",
            request,
            {
                headers: {
                    "Idempotency-Key": idempotencyKey
                }
            }
        );

        return response.data.data;
    }

    async createCodPayment(
        request: CreatePaymentRequest,
        idempotencyKey: string
    ): Promise<PaymentResponse> {

        const response = await apiClient.post<
            MaithilResponse<PaymentResponse>
        >(
            "/payment/api/cod",
            request,
            {
                headers: {
                    "Idempotency-Key": idempotencyKey
                }
            }
        );

        return response.data.data;
    }

    async getPayment(
        paymentId: string
    ): Promise<PaymentResponse> {

        const response = await apiClient.get(
            `/payment/api/${paymentId}`
        );

        return response.data.data;
    }

    async getPaymentByOrder(
        orderId: string
    ): Promise<PaymentResponse> {

        const response = await apiClient.get(
            `/payment/api/order/${orderId}`
        );

        return response.data.data;
    }

    async verifyPayment(
        request: VerifyPaymentRequest,
        idempotencyKey: string
    ): Promise<PaymentResponse> {

        const response = await apiClient.post(
            "/payment/api/verify",
            request,
            {
                headers: {
                    "Idempotency-Key": idempotencyKey
                }
            }
        );

        return response.data.data;
    }
}

export const paymentService = new PaymentService();