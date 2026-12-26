import apiClient from "@/lib/api-client";
import { MaithilResponse } from "@/types/common";

export interface ReviewResponse {
  id: string;
  userId: string;
  productId: string;
  productSlug?: string;
  productName?: string;
  reviewerName: string;
  rating: number;
  title?: string;
  comment?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProductReviewsSummaryResponse {
  productId: string;
  averageRating: number;
  totalReviews: number;
  ratingBreakdown: Record<string, number>;
  reviews: ReviewResponse[];
  page: number;
  totalPages: number;
}

export interface ReviewRequest {
  productId: string;
  productSlug?: string;
  productName?: string;
  rating: number;
  title?: string;
  comment?: string;
}

export const reviewService = {
  getProductReviews: async (
    productId: string,
    page = 0,
    size = 10
  ): Promise<ProductReviewsSummaryResponse> => {
    const response = await apiClient.get<MaithilResponse<ProductReviewsSummaryResponse>>(
      `/user/api/public/reviews/product/${productId}`,
      { params: { page, size } }
    );
    return response.data.data;
  },

  submitReview: async (request: ReviewRequest): Promise<ReviewResponse> => {
    const response = await apiClient.post<MaithilResponse<ReviewResponse>>(
      "/user/api/reviews",
      request,
      {
        headers: {
          "Idempotency-Key": crypto.randomUUID(),
        },
      }
    );
    return response.data.data;
  },

  deleteReview: async (reviewId: string): Promise<void> => {
    await apiClient.delete(`/user/api/reviews/${reviewId}`);
  },
};
