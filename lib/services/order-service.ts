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
            `/order/api/${orderId}`,
            {
                headers: {
                    "Idempotency-Key": crypto.randomUUID()
                }
            }
        );

        return response.data.data;
    }

    async getActivePendingOrder(): Promise<OrderResponse | null> {
        const response = await apiClient.get(
            "/order/api/pending-checkout"
        );

        return response.data.data ?? null;
    }

    async getOrderStages(): Promise<OrderStagesPayload> {
        if (cachedStages) return cachedStages;
        try {
            const response = await apiClient.get("/order/api/public/stages");
            if (response.data?.data?.stages?.length) {
                cachedStages = response.data.data;
                return cachedStages!;
            }
        } catch {
            // Safe fallback if stages endpoint is unreachable
        }
        return {
            stages: DEFAULT_ORDER_STAGES,
            journeyStages: DEFAULT_ORDER_STAGES.filter((s) => s.journeyVisible),
            aliases: {},
        };
    }
}

export interface OrderStageDefinition {
    code: string;
    label: string;
    journeyLabel: string;
    rank: number;
    journeyVisible: boolean;
    terminal: boolean;
    failure: boolean;
    headline: string;
    copy: string;
}

export interface OrderStagesPayload {
    stages: OrderStageDefinition[];
    journeyStages: OrderStageDefinition[];
    aliases: Record<string, string>;
}

export const DEFAULT_ORDER_STAGES: OrderStageDefinition[] = [
    { code: "ORDER_PAYMENT_PENDING", label: "Payment Pending", journeyLabel: "Order Placed", rank: 0, journeyVisible: true, terminal: false, failure: false, headline: "Awaiting payment confirmation", copy: "Your order reservation is ready; complete payment verification to dispatch." },
    { code: "ORDER_CONFIRMED", label: "Confirmed", journeyLabel: "Verified Pay", rank: 1, journeyVisible: true, terminal: false, failure: false, headline: "Order & payment confirmed", copy: "Your order is confirmed and queued for protective studio packaging." },
    { code: "ORDER_PROCESSING", label: "Processing", journeyLabel: "Studio Prep", rank: 2, journeyVisible: true, terminal: false, failure: false, headline: "Preparing at the studio", copy: "Artisans are inspecting and preparing your handcrafted pieces." },
    { code: "ORDER_PACKED", label: "Packed", journeyLabel: "Studio Packed", rank: 3, journeyVisible: true, terminal: false, failure: false, headline: "Being packed at the studio", copy: "Your pieces are wrapped in protective museum-grade packaging for dispatch." },
    { code: "ORDER_SHIPPED", label: "Shipped", journeyLabel: "In Transit", rank: 4, journeyVisible: true, terminal: false, failure: false, headline: "On its way to you", copy: "Your parcel has left the Mithila hub and is traveling with our carrier." },
    { code: "ORDER_OUT_FOR_DELIVERY", label: "Out for Delivery", journeyLabel: "Out for Delivery", rank: 5, journeyVisible: true, terminal: false, failure: false, headline: "Arriving today", copy: "Your parcel is out for delivery with the local courier partner." },
    { code: "ORDER_DELIVERED", label: "Delivered", journeyLabel: "Delivered", rank: 6, journeyVisible: true, terminal: true, failure: false, headline: "Delivered to your doorstep", copy: "Your handcrafted Mithila collection has arrived safely." },
    { code: "ORDER_CANCELLED", label: "Cancelled", journeyLabel: "Cancelled", rank: -1, journeyVisible: false, terminal: true, failure: true, headline: "Order cancelled", copy: "This order was cancelled and any held inventory has been released." },
    { code: "ORDER_PAYMENT_FAILED", label: "Payment Failed", journeyLabel: "Payment Failed", rank: -1, journeyVisible: false, terminal: true, failure: true, headline: "Order did not complete", copy: "Payment could not be verified. You can retry checkout anytime." },
];

let cachedStages: OrderStagesPayload | null = null;

export const orderService = new OrderService();