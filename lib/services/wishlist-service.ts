import apiClient from "@/lib/api-client";
import { MaithilResponse } from "@/types/common";

export interface WishlistItemResponse {
  id: string;
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl?: string;
  price?: number;
  salePrice?: number;
  categoryName?: string;
  createdAt: string;
}

export interface WishlistToggleRequest {
  productId: string;
  productSlug: string;
  productName: string;
  imageUrl?: string;
  price?: number;
  salePrice?: number;
  categoryName?: string;
}

export interface WishlistToggleResponse {
  wishlisted: boolean;
  productId: string;
  items: WishlistItemResponse[];
}

export const wishlistService = {
  getWishlist: async (): Promise<WishlistItemResponse[]> => {
    const response = await apiClient.get<MaithilResponse<WishlistItemResponse[]>>(
      "/user/api/wishlist"
    );
    return response.data.data ?? [];
  },

  toggleWishlist: async (
    request: WishlistToggleRequest
  ): Promise<WishlistToggleResponse> => {
    const response = await apiClient.post<MaithilResponse<WishlistToggleResponse>>(
      "/user/api/wishlist/toggle",
      request
    );
    return response.data.data;
  },

  removeItem: async (productId: string): Promise<WishlistItemResponse[]> => {
    const response = await apiClient.delete<MaithilResponse<WishlistItemResponse[]>>(
      `/user/api/wishlist/${productId}`
    );
    return response.data.data ?? [];
  },

  clearWishlist: async (): Promise<WishlistItemResponse[]> => {
    const response = await apiClient.delete<MaithilResponse<WishlistItemResponse[]>>(
      "/user/api/wishlist"
    );
    return response.data.data ?? [];
  },
};
