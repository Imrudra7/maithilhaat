"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Loader2, MessageSquarePlus, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";
import { notify } from "@/lib/notify";
import {
  ProductReviewsSummaryResponse,
  reviewService,
} from "@/lib/services/review-service";

interface ProductReviewsSectionProps {
  productId: string;
  productSlug?: string;
  productName?: string;
}

function StarRow({
  rating,
  size = "h-4 w-4",
}: {
  rating: number;
  size?: string;
}) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`${size} ${
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-zinc-600"
          }`}
        />
      ))}
    </div>
  );
}

export function ProductReviewsSection({
  productId,
  productSlug,
  productName,
}: ProductReviewsSectionProps) {
  const { isLoggedIn, user } = useAuth();
  const [summary, setSummary] = useState<ProductReviewsSummaryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadReviews = useCallback(async () => {
    try {
      const data = await reviewService.getProductReviews(productId, 0, 10);
      setSummary(data);
    } catch {
      // keep silent if reviews endpoint is still warming up
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      notify.info("Sign in to write a review");
      return;
    }
    setSubmitting(true);
    try {
      await reviewService.submitReview({
        productId,
        productSlug,
        productName,
        rating,
        title: title.trim() || undefined,
        comment: comment.trim() || undefined,
      });
      notify.success("Review saved", {
        description: "Thank you for sharing your feedback!",
      });
      setTitle("");
      setComment("");
      await loadReviews();
    } catch (error: unknown) {
      const msg =
        (error as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "Could not submit your review";
      notify.error("Review failed", { description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      await reviewService.deleteReview(reviewId);
      notify.success("Review deleted");
      await loadReviews();
    } catch {
      notify.error("Could not delete review");
    } finally {
      setDeletingId(null);
    }
  };

  const total = summary?.totalReviews ?? 0;
  const avg = summary?.averageRating ?? 0;
  const breakdown = summary?.ratingBreakdown ?? {};

  return (
    <section className="mt-10 rounded-2xl border border-foreground/[0.08] bg-zinc-900/45 p-5 sm:p-7">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-foreground/[0.08] pb-5">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-indigo-400">
            Collector Reviews
          </p>
          <h2 className="mt-1 text-xl font-semibold text-foreground sm:text-2xl">
            Ratings &amp; Feedback
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="mh-num font-mono text-3xl font-bold text-foreground">
            {total > 0 ? avg.toFixed(1) : "—"}
          </span>
          <div>
            <StarRow rating={avg} />
            <p className="mt-0.5 text-xs text-zinc-400">
              {total === 0
                ? "No reviews yet"
                : `${total} verified ${total === 1 ? "review" : "reviews"}`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[320px_1fr]">
        {/* Left: Rating Distribution + Write Review Form */}
        <div className="space-y-6">
          <div className="space-y-2 rounded-xl border border-foreground/[0.06] bg-zinc-950/60 p-4">
            {[5, 4, 3, 2, 1].map((star) => {
              const count = Number(breakdown[String(star)] ?? 0);
              const pct = total > 0 ? Math.round((count / total) * 100) : 0;
              return (
                <div key={star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-7 font-mono text-zinc-300">{star}★</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-amber-400 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono text-zinc-500">
                    {count}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-foreground/[0.08] bg-zinc-950/60 p-4">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <MessageSquarePlus className="h-4 w-4 text-indigo-400" />
              Write a Review
            </h3>
            {!isLoggedIn ? (
              <div className="mt-3 space-y-3">
                <p className="text-xs text-zinc-400">
                  Sign in to rate this artwork and share your experience with other
                  collectors.
                </p>
                <Button asChild size="sm" variant="secondary" className="w-full rounded-xl">
                  <Link
                    href={`/login?redirect=${encodeURIComponent(
                      productSlug ? `/product/${productSlug}` : "/shop"
                    )}`}
                  >
                    Sign in to Review
                  </Link>
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-3 space-y-3">
                <div>
                  <p className="mb-1.5 text-xs text-zinc-400">Your Rating</p>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => {
                      const active = star <= (hoverRating || rating);
                      return (
                        <button
                          key={star}
                          type="button"
                          onMouseEnter={() => setHoverRating(star)}
                          onMouseLeave={() => setHoverRating(0)}
                          onClick={() => setRating(star)}
                          className="p-0.5 transition-transform hover:scale-110"
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star
                            className={`h-6 w-6 ${
                              active
                                ? "fill-amber-400 text-amber-400"
                                : "text-zinc-600"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Headline (optional)"
                  maxLength={160}
                  className="h-10 text-xs"
                />

                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share craft quality, packaging, or delivery experience..."
                  rows={3}
                  maxLength={2000}
                  className="w-full rounded-xl border border-foreground/[0.1] bg-zinc-900/80 px-3 py-2 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-indigo-400/50 focus:outline-none"
                />

                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting}
                  className="h-10 w-full rounded-xl font-semibold"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    "Submit Review"
                  )}
                </Button>
              </form>
            )}
          </div>
        </div>

        {/* Right: Review List */}
        <div className="space-y-3">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : !summary || summary.reviews.length === 0 ? (
            <div className="rounded-xl border border-dashed border-foreground/[0.08] bg-zinc-950/40 p-8 text-center">
              <p className="text-sm font-medium text-zinc-300">
                Be the first to review this piece
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Your review helps fellow collectors discover authentic Mithila craft.
              </p>
            </div>
          ) : (
            summary.reviews.map((rev) => {
              const isOwner = user?.id && String(user.id) === String(rev.userId);
              return (
                <article
                  key={rev.id}
                  className="rounded-xl border border-foreground/[0.07] bg-zinc-950/60 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <StarRow rating={rev.rating} size="h-3.5 w-3.5" />
                        <span className="text-xs font-semibold text-zinc-200">
                          {rev.reviewerName}
                        </span>
                      </div>
                      {rev.title && (
                        <h4 className="mt-1.5 text-sm font-semibold text-foreground">
                          {rev.title}
                        </h4>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-zinc-500">
                        {new Date(rev.updatedAt || rev.createdAt).toLocaleDateString()}
                      </span>
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => handleDelete(rev.id)}
                          disabled={deletingId === rev.id}
                          className="rounded-md p-1 text-zinc-500 hover:bg-foreground/5 hover:text-rose-400"
                          aria-label="Delete your review"
                        >
                          {deletingId === rev.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Trash2 className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                  {rev.comment && (
                    <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-zinc-300">
                      {rev.comment}
                    </p>
                  )}
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
