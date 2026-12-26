// src/lib/services/cart-service.ts

import apiClient from '../api-client';
import { productService } from './product-service';
import { MaithilResponse } from '@/types/common';
import {
    AddCartItemRequest,
    UpdateCartItemRequest,
    CartItemResponse,
    CartResponse
} from '@/types/cart';
import { ProductResponse } from '@/types/product';
import { notify } from '@/lib/notify';

const cartUrl = '/cart/api';
const GUEST_CART_STORAGE_KEY = 'maithilhaat_guest_cart_v1';
const POST_CHECKOUT_CLEAR_KEY = 'maithilhaat_post_checkout_clear_until';
const POST_CHECKOUT_CLEAR_GUARD_MS = 6000;

interface GuestCartEntry {
    productId: string;
    variantId: string;
    quantity: number;
}

let isAuthenticatedSession = false;
let activeSyncPromise: Promise<CartResponse | null> | null = null;
let postCheckoutClearUntilMs = 0;
let pendingCartRefreshTimers: number[] = [];

function clearPendingRefreshTimers(): void {
    if (typeof window === 'undefined' || pendingCartRefreshTimers.length === 0) return;
    for (const id of pendingCartRefreshTimers) {
        window.clearTimeout(id);
    }
    pendingCartRefreshTimers = [];
}

function setPostCheckoutClearGuard(): void {
    const until = Date.now() + POST_CHECKOUT_CLEAR_GUARD_MS;
    postCheckoutClearUntilMs = until;
    if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
        try {
            window.sessionStorage.setItem(POST_CHECKOUT_CLEAR_KEY, String(until));
        } catch {
            // Ignore storage errors
        }
    }
}

function clearPostCheckoutGuard(): void {
    postCheckoutClearUntilMs = 0;
    clearPendingRefreshTimers();
    if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
        try {
            window.sessionStorage.removeItem(POST_CHECKOUT_CLEAR_KEY);
        } catch {
            // Ignore storage errors
        }
    }
}

function isPostCheckoutClearGuardActive(): boolean {
    const now = Date.now();
    if (postCheckoutClearUntilMs > now) {
        return true;
    }
    if (typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined') {
        try {
            const raw = window.sessionStorage.getItem(POST_CHECKOUT_CLEAR_KEY);
            if (raw) {
                const parsed = Number(raw);
                if (Number.isFinite(parsed) && parsed > now) {
                    postCheckoutClearUntilMs = parsed;
                    return true;
                }
                window.sessionStorage.removeItem(POST_CHECKOUT_CLEAR_KEY);
            }
        } catch {
            // Ignore storage errors
        }
    }
    return false;
}

function isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readGuestEntries(): GuestCartEntry[] {
    if (!isBrowser()) return [];
    try {
        const raw = window.localStorage.getItem(GUEST_CART_STORAGE_KEY);
        if (!raw) return [];
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(
            (e): e is GuestCartEntry =>
                e &&
                typeof e.productId === 'string' &&
                typeof e.variantId === 'string' &&
                typeof e.quantity === 'number' &&
                e.quantity > 0
        );
    } catch {
        return [];
    }
}

function writeGuestEntries(entries: GuestCartEntry[]): void {
    if (!isBrowser()) return;
    try {
        if (entries.length === 0) {
            window.localStorage.removeItem(GUEST_CART_STORAGE_KEY);
        } else {
            window.localStorage.setItem(GUEST_CART_STORAGE_KEY, JSON.stringify(entries));
        }
    } catch {
        // Ignore storage quota errors
    }
}

function makeGuestItemId(productId: string, variantId: string): string {
    return `guest:${productId}:${variantId}`;
}

function parseGuestItemId(cartItemId: string): { productId: string; variantId: string } | null {
    if (!cartItemId.startsWith('guest:')) return null;
    const parts = cartItemId.split(':');
    if (parts.length < 3) return null;
    return { productId: parts[1], variantId: parts.slice(2).join(':') };
}

function isUnauthorizedError(error: unknown): boolean {
    const status = (error as { response?: { status?: number } })?.response?.status;
    return status === 401 || status === 403;
}

function getDistinctProductCount(cart: CartResponse): number {
    return new Set((cart.items ?? []).map((item) => item.productId)).size;
}

function getDistinctGuestProductCount(entries: GuestCartEntry[]): number {
    return new Set(entries.map((entry) => entry.productId)).size;
}

function emitCartUpdated(
    cart: CartResponse,
    action: 'add' | 'update' | 'delete' | 'clear' | 'sync' = 'update'
) {
    if (typeof window === 'undefined') return;

    window.dispatchEvent(
        new CustomEvent('maithilhaat:cart-updated', {
            detail: {
                action,
                count: getDistinctProductCount(cart),
                cart,
            },
        })
    );
}

function emptyGuestCartResponse(): CartResponse {
    return {
        cartId: 'guest-cart',
        status: 'ACTIVE',
        items: [],
        itemTotalAmount: '0',
        discountedItemTotalAmount: '0',
        handlingFee: '0',
        deliveryPartnerFee: '0',
        platformFee: '0',
        toPay: '0',
    };
}

async function buildGuestCartResponse(entries: GuestCartEntry[]): Promise<CartResponse> {
    if (entries.length === 0) {
        return emptyGuestCartResponse();
    }

    const distinctProductIds = Array.from(new Set(entries.map((e) => e.productId)));
    const productMap = new Map<string, ProductResponse>();

    await Promise.allSettled(
        distinctProductIds.map(async (id) => {
            try {
                const product = await productService.getProductById(id);
                if (product) {
                    productMap.set(id, product);
                }
            } catch {
                // Keep entry with fallback fields if product lookup fails
            }
        })
    );

    const items: CartItemResponse[] = [];
    let itemTotal = 0;
    let discountedTotal = 0;

    for (const entry of entries) {
        const product = productMap.get(entry.productId);
        const variant = product?.variants?.find((v) => v.id === entry.variantId);

        const listPrice = Number(variant?.price ?? variant?.salePrice ?? 0) || 0;
        const effectivePrice = Number(variant?.salePrice ?? variant?.price ?? 0) || 0;
        const lineList = listPrice * entry.quantity;
        const lineDiscounted = effectivePrice * entry.quantity;

        itemTotal += lineList;
        discountedTotal += lineDiscounted;

        const variantLabel = variant?.variantAttributes
            ? Object.values(variant.variantAttributes).map(String).join(' / ')
            : undefined;

        items.push({
            slug: product?.slug,
            productSlug: product?.slug,
            imageUrl: product?.imageUrl,
            productName: product?.name ?? 'MaithilArt Item',
            variantLabel,
            cartItemId: makeGuestItemId(entry.productId, entry.variantId),
            productId: entry.productId,
            variantId: entry.variantId,
            quantity: entry.quantity,
            packSize: '',
            uom: '',
            unitPrice: String(effectivePrice),
            discountedPrice: String(lineDiscounted),
            value: String(lineList),
        });
    }

    return {
        cartId: 'guest-cart',
        status: 'ACTIVE',
        items,
        itemTotalAmount: String(itemTotal),
        discountedItemTotalAmount: String(discountedTotal),
        handlingFee: '0',
        deliveryPartnerFee: '0',
        platformFee: '0',
        toPay: String(discountedTotal),
    };
}

function addGuestEntry(requestBody: AddCartItemRequest): GuestCartEntry[] {
    const entries = readGuestEntries();
    const qtyToAdd = Math.max(1, Number(requestBody.quantity) || 1);
    const existing = entries.find(
        (e) => e.productId === requestBody.productId && e.variantId === requestBody.variantId
    );
    if (existing) {
        existing.quantity += qtyToAdd;
    } else {
        entries.push({
            productId: requestBody.productId,
            variantId: requestBody.variantId,
            quantity: qtyToAdd,
        });
    }
    writeGuestEntries(entries);
    return entries;
}

export const cartService = {
    setAuthenticated: (authenticated: boolean) => {
        isAuthenticatedSession = authenticated;
    },

    getGuestCartCount: (): number => {
        return getDistinctGuestProductCount(readGuestEntries());
    },

    hasGuestCartItems: (): boolean => {
        return readGuestEntries().length > 0;
    },

    syncGuestCartToServer: async (): Promise<CartResponse | null> => {
        if (!isAuthenticatedSession) return null;
        if (activeSyncPromise) return activeSyncPromise;

        const entries = readGuestEntries();
        if (entries.length === 0) return null;

        activeSyncPromise = (async () => {
            const remaining: GuestCartEntry[] = [];
            let syncedCount = 0;

            for (const entry of entries) {
                try {
                    await apiClient.post<MaithilResponse<CartResponse>>(cartUrl, {
                        productId: entry.productId,
                        variantId: entry.variantId,
                        quantity: entry.quantity,
                    }, {
                        headers: {
                            'Idempotency-Key': crypto.randomUUID(),
                        },
                    });
                    syncedCount++;
                } catch {
                    remaining.push(entry);
                }
            }

            writeGuestEntries(remaining);

            try {
                const response = await apiClient.get<MaithilResponse<CartResponse>>(cartUrl);
                const serverCart = response.data.data;
                emitCartUpdated(serverCart, 'sync');
                if (syncedCount > 0) {
                    notify.success('Your cart items have been synced');
                }
                return serverCart;
            } catch {
                return null;
            }
        })().finally(() => {
            activeSyncPromise = null;
        });

        return activeSyncPromise;
    },

    getCart: async (): Promise<CartResponse> => {
        if (activeSyncPromise) {
            await activeSyncPromise;
        }

        if (!isAuthenticatedSession) {
            return buildGuestCartResponse(readGuestEntries());
        }

        try {
            const response =
                await apiClient.get<MaithilResponse<CartResponse>>(cartUrl);
            const serverCart = response.data.data;
            if ((serverCart?.items ?? []).length === 0) {
                clearPostCheckoutGuard();
                return serverCart;
            }
            if (isPostCheckoutClearGuardActive()) {
                return {
                    ...emptyGuestCartResponse(),
                    cartId: serverCart.cartId,
                    status: serverCart.status ?? 'ACTIVE',
                };
            }
            return serverCart;
        } catch (error) {
            if (isUnauthorizedError(error)) {
                isAuthenticatedSession = false;
                return buildGuestCartResponse(readGuestEntries());
            }
            throw error;
        }
    },

    addToCart: async (
        requestBody: AddCartItemRequest
    ): Promise<CartResponse> => {
        clearPostCheckoutGuard();
        if (!isAuthenticatedSession) {
            const entries = addGuestEntry(requestBody);
            const guestCart = await buildGuestCartResponse(entries);
            notify.success('Item added to cart');
            emitCartUpdated(guestCart, 'add');
            return guestCart;
        }

        try {
            const response =
                await apiClient.post<MaithilResponse<CartResponse>>(
                    cartUrl,
                    requestBody,
                    {
                        headers: {
                            'Idempotency-Key': crypto.randomUUID(),
                        },
                    }
                );

            notify.success(response.data.message);
            emitCartUpdated(response.data.data, 'add');

            return response.data.data;
        } catch (error) {
            if (isUnauthorizedError(error)) {
                isAuthenticatedSession = false;
                const entries = addGuestEntry(requestBody);
                const guestCart = await buildGuestCartResponse(entries);
                notify.success('Item added to cart');
                emitCartUpdated(guestCart, 'add');
                return guestCart;
            }
            throw error;
        }
    },

    updateCart: async (
        requestBody: UpdateCartItemRequest
    ): Promise<CartResponse> => {
        clearPostCheckoutGuard();
        if (!isAuthenticatedSession || requestBody.cartItemId.startsWith('guest:')) {
            const parsed = parseGuestItemId(requestBody.cartItemId);
            const entries = readGuestEntries();
            if (parsed) {
                const idx = entries.findIndex(
                    (e) => e.productId === parsed.productId && e.variantId === parsed.variantId
                );
                if (idx !== -1) {
                    if (requestBody.method === 'CART_INCREASE_ITEM') {
                        entries[idx].quantity += 1;
                    } else if (requestBody.method === 'CART_DECREASE_ITEM') {
                        entries[idx].quantity -= 1;
                    } else if (typeof requestBody.quantity === 'number') {
                        entries[idx].quantity = requestBody.quantity;
                    }
                    if (entries[idx].quantity <= 0) {
                        entries.splice(idx, 1);
                    }
                    writeGuestEntries(entries);
                }
            }
            const guestCart = await buildGuestCartResponse(entries);
            notify.success('Cart updated');
            emitCartUpdated(guestCart, 'update');
            return guestCart;
        }

        const response =
            await apiClient.patch<MaithilResponse<CartResponse>>(
                cartUrl,
                requestBody
            );

        notify.success(response.data.message);
        emitCartUpdated(response.data.data, 'update');

        return response.data.data;
    },

    deleteItem: async (
        requestBody: UpdateCartItemRequest
    ): Promise<CartResponse> => {
        clearPostCheckoutGuard();
        if (!isAuthenticatedSession || requestBody.cartItemId.startsWith('guest:')) {
            const parsed = parseGuestItemId(requestBody.cartItemId);
            const entries = readGuestEntries().filter(
                (e) => !parsed || e.productId !== parsed.productId || e.variantId !== parsed.variantId
            );
            writeGuestEntries(entries);
            const guestCart = await buildGuestCartResponse(entries);
            notify.success('Item removed from cart');
            emitCartUpdated(guestCart, 'delete');
            return guestCart;
        }

        const response =
            await apiClient.delete<MaithilResponse<CartResponse>>(
                `${cartUrl}/item`,
                {
                    data: requestBody
                }
            );

        notify.success(response.data.message);
        emitCartUpdated(response.data.data, 'delete');

        return response.data.data;
    },

    clearCart: async (): Promise<CartResponse> => {
        clearPostCheckoutGuard();
        if (!isAuthenticatedSession) {
            writeGuestEntries([]);
            const empty = emptyGuestCartResponse();
            notify.success('Cart cleared');
            emitCartUpdated(empty, 'clear');
            return empty;
        }

        const response =
            await apiClient.delete<MaithilResponse<CartResponse>>(
                `${cartUrl}/all`
            );

        notify.success(response.data.message);
        emitCartUpdated(response.data.data, 'clear');

        return response.data.data;
    },

    /** Call after a successful payment/COD confirmation: backend clears cart async, so zero badge + suppress stale reads briefly while re-syncing. */
    markCartCleared: (): void => {
        if (typeof window === 'undefined') return;
        writeGuestEntries([]);
        setPostCheckoutClearGuard();
        clearPendingRefreshTimers();
        window.dispatchEvent(
            new CustomEvent('maithilhaat:cart-updated', {
                detail: { action: 'clear', count: 0, cart: emptyGuestCartResponse() },
            })
        );
        pendingCartRefreshTimers = [500, 2000, 5000].map((ms) =>
            window.setTimeout(
                () => window.dispatchEvent(new CustomEvent('maithilhaat:cart-refresh')),
                ms
            )
        );
    },

    validateCoupon: async (
        code: string,
        orderAmount: number
    ): Promise<{
        valid: boolean;
        code: string;
        discountType: string;
        discountAmount: number;
        finalAmount: number;
        message: string;
    }> => {
        const response = await apiClient.post<
            MaithilResponse<{
                valid: boolean;
                code: string;
                discountType: string;
                discountAmount: number;
                finalAmount: number;
                message: string;
            }>
        >(`${cartUrl}/coupons/validate`, {
            code: code.trim().toUpperCase(),
            orderAmount,
        });
        return response.data.data;
    }
};
