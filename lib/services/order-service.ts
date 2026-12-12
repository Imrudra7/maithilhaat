import apiClient from "@/lib/api-client";

export interface PlaceOrderRequest {
    fullName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    pendingOrderId?: string;
    couponCode?: string;
}

export interface OrderAddressResponse {
    fullName: string;
    phoneNumber: string;
    addressLine1: string;
    addressLine2?: string;
    landmark?: string;
    city: string;
    state: string;
    country: string;
    postalCode: string;
    pendingOrderId?: string;
    couponCode?: string;
}

export interface OrderItemResponse {
    orderItemId: string;
    productId: string;
    variantId: string;

    productName: string;
    variantLabel: string;
    imageUrl: string;

    quantity: number;

    packSize: number;
    uom: string;

    unitPrice: number;
    discountedPrice: number;

    totalAmount: number;
}

export interface OrderResponse {

    orderId: string;

    status: string;

    paymentStatus?: string;

    address: OrderAddressResponse;

    items: OrderItemResponse[];

    itemTotalAmount: number;

    discountedItemTotalAmount: number;

    handlingFee: number;

    deliveryPartnerFee: number;

    platformFee: number;

    toPay: number;

    couponCode?: string;

    couponDiscount?: number;

    createdAt: string;

    updatedAt: string;
}

class OrderService {

    async placeOrder(
        request: PlaceOrderRequest,
        idempotencyKey: string
    ): Promise<OrderResponse> {

        const response = await apiClient.post(
            "/order/api",
            request,
            {
                headers: {
                    "Idempotency-Key": idempotencyKey
                }
            }
        );

        return response.data.data;
    }

    async getOrders(): Promise<OrderResponse[]> {

        const response = await apiClient.get(
            "/order/api"
        );

        return response.data.data;
    }

    async getOrder(
        orderId: string
    ): Promise<OrderResponse> {

        const response = await apiClient.get(
            `/order/api/${orderId}`
        );

        return response.data.data;
    }

    async updateAddress(
        orderId: string,
        request: PlaceOrderRequest
    ): Promise<OrderResponse> {

        const response = await apiClient.put(
            `/order/api/${orderId}/address`,
            request
        );

        return response.data.data;
    }

    async cancelOrder(
        orderId: string
    ): Promise<OrderResponse> {

        const response = await apiClient.delete(
            `/order/api/${orderId}`
        );

        return response.data.data;
    }

    async getActivePendingOrder(): Promise<OrderResponse | null> {
        const response = await apiClient.get(
            "/order/api/pending-checkout"
        );

        return response.data.data ?? null;
    }
}

export const orderService = new OrderService();