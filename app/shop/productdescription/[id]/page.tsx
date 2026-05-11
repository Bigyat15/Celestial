"use client";

import { useEffect, useState } from "react";
import {
  Star,
  ShoppingCart,
  Zap,
  CheckCircle2,
  ShieldCheck,
  Truck,
  RotateCcw,
  Pencil,
  Trash2,
  Send,
  X,
} from "lucide-react";
import { useParams } from "next/navigation";

interface Product {
  id: number;
  name: string;
  price: string;
  description?: string;
  image_url?: string;
  slug: string;
  stock: number;
  brand?: string;
  skin_tone?: string[];
  skin_type?: string[];
}

export default function ProductDescriptionPage() {
  const params = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Review states
  const [reviews, setReviews] = useState<any[]>([]);
  const [eligibility, setEligibility] = useState({
    eligible: false,
    alreadyReviewed: false,
    userId: null as number | null,
  });
  const [reviewLoading, setReviewLoading] = useState(true);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: "" });
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editForm, setEditForm] = useState({ rating: 5, comment: "" });

  useEffect(() => {
    const fetchProduct = async () => {
      if (!params) return;
      const id = Number(params.id);
      if (isNaN(id)) {
        setProduct(null);
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/products/${id}`);
        const data = await res.json();
        setProduct(data.error ? null : data);
      } catch {
        setProduct(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
    fetchReviews();
    checkEligibility();
  }, [params]);

  const fetchReviews = async () => {
    if (!params) return;
    const id = Number(params.id);
    try {
      const res = await fetch(`/api/reviews?productId=${id}`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
    } finally {
      setReviewLoading(false);
    }
  };

  const checkEligibility = async () => {
    if (!params) return;
    const id = Number(params.id);
    try {
      const res = await fetch(
        `/api/reviews/check-eligibility?productId=${id}`,
        {
          credentials: "include",
        },
      );
      if (res.ok) {
        const data = await res.json();
        setEligibility(data);
      }
    } catch (error) {
      console.error("Failed to check eligibility:", error);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: product.id,
          rating: reviewForm.rating,
          comment: reviewForm.comment,
        }),
      });

      if (res.ok) {
        setReviewForm({ rating: 5, comment: "" });
        await fetchReviews();
        await checkEligibility();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to submit review");
      }
    } catch (error) {
      console.error("Review submission error:", error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewUpdate = async (reviewId: number) => {
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          rating: editForm.rating,
          comment: editForm.comment,
        }),
      });

      if (res.ok) {
        setEditingReviewId(null);
        await fetchReviews();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to update review");
      }
    } catch (error) {
      console.error("Review update error:", error);
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleReviewDelete = async (reviewId: number) => {
    if (!confirm("Are you sure you want to delete this review?")) return;

    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
        credentials: "include",
      });

      if (res.ok) {
        await fetchReviews();
        await checkEligibility();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to delete review");
      }
    } catch (error) {
      console.error("Review deletion error:", error);
    }
  };

  const addToCart = async () => {
    if (!product) return;
    setAdding(true);

    try {
      await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          productId: product.id,
        }),
      });
      window.dispatchEvent(new Event("cart-updated"));
    } catch (error) {
      console.error("Failed to add to cart:", error);
    } finally {
      // Add a small delay for feedback
      setTimeout(() => setAdding(false), 500);
    }
  };

  const handleBuyNow = () => {
    if (!product || product.stock <= 0) return;
    window.location.href = `/checkout?productId=${product.id}&quantity=1`;
  };

  if (loading)
    return (
      <div className="flex items-center justify-center min-h-screen bg-stone-50">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 border-4 border-stone-300 border-t-stone-800 rounded-full animate-spin mb-4"></div>
          <p className="text-stone-500 font-medium">Curating your beauty...</p>
        </div>
      </div>
    );

  if (!product)
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-stone-50 text-stone-600">
        <h2 className="text-2xl font-light mb-4 text-stone-800">
          Product not found.
        </h2>
        <a
          href="/shop"
          className="text-stone-500 hover:text-stone-800 underline transition-colors font-medium"
        >
          Return to Shop
        </a>
      </div>
    );

  return (
    <div className="min-h-screen bg-stone-50 pb-20 pt-12 px-6 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <nav className="flex items-center gap-2 text-xl text-stone-400 mb-12">
          <a href="/" className="hover:text-stone-600 transition-colors">
            Home
          </a>
          <span>/</span>
          <a href="/shop" className="hover:text-stone-600 transition-colors">
            Shop
          </a>
          <span>/</span>
          <span className="text-stone-600">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 xl:gap-24 items-start">
          <div className="lg:sticky lg:top-32">
            <div className="relative group overflow-hidden rounded-3xl bg-white p-4 shadow-xl shadow-stone-200/50 border border-stone-100">
              <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-stone-50">
                <img
                  src={product.image_url || "/assets/default.jpg"}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {product.stock <= 5 && product.stock > 0 && (
                <div className="absolute top-8 left-8 bg-amber-500/90 backdrop-blur-md text-white px-3 py-1 rounded-full text-[10px] uppercase font-bold tracking-tighter">
                  Limited Stock
                </div>
              )}
              {product.stock <= 0 && (
                <div className="absolute inset-0 bg-stone-200/40 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
                  <div className="bg-white/90 px-6 py-2 rounded-full text-stone-800 font-bold uppercase tracking-widest shadow-xl">
                    Out of Stock
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col">
            <div className="mb-2">
              <span className="text-stone-400 text-xs font-bold tracking-[0.3em] uppercase">
                {product.brand || "Celestial Collective"}
              </span>
            </div>

            <h1 className="text-3xl md:text-5xl lg:text-7xl font-extralight text-gray-600 mb-6 leading-[1.1] tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-6 mb-8 border-b border-stone-200 pb-8">
              <p className="text-3xl font-light text-stone-600">
                Rs {parseFloat(product.price).toLocaleString()}
              </p>
              <div className="flex items-center gap-1 border-l border-stone-200 pl-6">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${i < 4 ? "text-amber-400 fill-amber-400" : "text-stone-300"}`}
                    />
                  ))}
                </div>
                <span className="text-xs font-bold text-stone-400 tracking-wider">
                  4.8 (124 REVIEWS)
                </span>
              </div>
            </div>

            <div className="space-y-6 mb-10">
              <p className="text-stone-500 leading-relaxed text-lg">
                {product.description ||
                  "The ultimate secret to effortless radiance and flawless beauty. Carefully formulated for all who seek perfection."}
              </p>

              <div className="flex flex-wrap gap-2">
                {product.skin_type?.map((type) => (
                  <span
                    key={type}
                    className="px-3 py-1 bg-stone-100 text-stone-500 text-[10px] rounded-full uppercase font-bold tracking-widest border border-stone-200"
                  >
                    {type}
                  </span>
                ))}
              </div>

              <div className="flex items-center gap-3 pt-2">
                <span className="text-xs font-bold text-stone-800 uppercase tracking-widest">
                  Availability:
                </span>
                {product.stock > 0 ? (
                  <span className="px-3 py-1 bg-emerald-50/50 text-emerald-600 text-[10px] rounded-full uppercase font-bold tracking-widest border border-emerald-100 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    In Stock ({product.stock})
                  </span>
                ) : (
                  <span className="px-3 py-1 bg-stone-100 text-stone-500 text-[10px] rounded-full uppercase font-bold tracking-widest border border-stone-200">
                    Out of Stock
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-4 mb-12">
              {product.stock <= 0 ? (
                <button
                  disabled
                  className="w-full py-5 rounded-full bg-stone-200 text-stone-400 font-bold uppercase tracking-widest cursor-not-allowed text-center border border-stone-100"
                >
                  Out of Stock
                </button>
              ) : (
                <>
                  <button
                    onClick={handleBuyNow}
                    className="group relative w-full py-5 rounded-full bg-stone-500 text-white font-bold uppercase tracking-widest overflow-hidden transition-all hover:bg-stone-600 active:scale-[0.98] cursor-pointer"
                  >
                    <span className="relative z-10 flex items-center justify-center gap-2">
                      <Zap className="w-4 h-4 fill-white" /> Buy Now
                    </span>
                  </button>

                  <button
                    onClick={addToCart}
                    disabled={adding}
                    className="w-full py-5 rounded-full border border-stone-200 text-stone-500 font-bold uppercase tracking-widest transition-all hover:bg-stone-100 disabled:opacity-50 flex items-center justify-center gap-2 active:scale-[0.98] cursor-pointer"
                  >
                    {adding ? (
                      <span className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-stone-300 border-t-stone-900 rounded-full animate-spin"></div>
                        Adding...
                      </span>
                    ) : (
                      <>
                        <ShoppingCart className="w-4 h-4" /> Add To Cart
                      </>
                    )}
                  </button>
                </>
              )}

              {product.stock > 0 && product.stock <= 5 && (
                <p className="text-center text-amber-600 text-[10px] font-bold uppercase tracking-widest flex items-center justify-center gap-1.5 animate-pulse">
                  Only {product.stock} left in stock - order soon!
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-6 sm:gap-y-8 gap-x-4 border-t border-stone-200 pt-10">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                  <Truck className="w-5 h-5 text-stone-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest mb-1">
                    Fast Delivery
                  </h4>
                  <p className="text-[10px] text-stone-400 uppercase tracking-wider">
                    2-4 business days
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-stone-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest mb-1">
                    Authentic
                  </h4>
                  <p className="text-[10px] text-stone-400 uppercase tracking-wider">
                    100% genuine
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                  <RotateCcw className="w-5 h-5 text-stone-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest mb-1">
                    Returns
                  </h4>
                  <p className="text-[10px] text-stone-400 uppercase tracking-wider">
                    7-day easy returns
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-5 h-5 text-stone-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-stone-800 uppercase tracking-widest mb-1">
                    Quality
                  </h4>
                  <p className="text-[10px] text-stone-400 uppercase tracking-wider">
                    Premium tested
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
          
        <div className="mt-16 md:mt-32 border-t border-stone-200 pt-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
            <h2 className="text-2xl md:text-3xl uppercase tracking-widest font-bold text-gray-600 border-b-2 border-stone-900 pb-5 w-fit">
              Customer Reviews
            </h2>
            <div className="flex items-center gap-1 mb-5">
              {[...Array(5)].map((_, i) => {
                const avgRating =
                  reviews.length > 0
                    ? reviews.reduce((acc, r) => acc + r.rating, 0) /
                      reviews.length
                    : 4.8;
                return (
                  <Star
                    key={i}
                    className={`w-3.5 h-3.5 ${i < Math.round(avgRating) ? "text-amber-400 fill-amber-400" : "text-stone-300"}`}
                  />
                );
              })}
              <span className="text-sm font-bold text-stone-400 tracking-wider ml-2 uppercase">
                {reviews.length} REVIEWS
              </span>
            </div>
          </div>

          <div className="max-w-3xl space-y-12">
            {eligibility.eligible && !eligibility.alreadyReviewed && (
              <div className="bg-white p-6 md:p-8 rounded-3xl border border-stone-200 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
                <h3 className="text-sm font-bold uppercase tracking-widest text-stone-800 mb-6 flex items-center gap-2">
                  <Send className="w-4 h-4" /> Share Your Experience
                </h3>
                <form onSubmit={handleReviewSubmit} className="space-y-6">
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-400 tracking-widest mb-3">
                      Your Rating
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() =>
                            setReviewForm({ ...reviewForm, rating: star })
                          }
                          className="cursor-pointer transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 ${star <= reviewForm.rating ? "text-amber-400 fill-amber-400" : "text-stone-200"}`}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase font-bold text-stone-400 tracking-widest mb-3">
                      Review Comment
                    </label>
                    <textarea
                      required
                      value={reviewForm.comment}
                      onChange={(e) =>
                        setReviewForm({
                          ...reviewForm,
                          comment: e.target.value,
                        })
                      }
                      placeholder="How was the product? What did you love about it?"
                      className="w-full bg-stone-50 border border-stone-100 rounded-2xl p-4 text-stone-600 focus:outline-none focus:border-stone-300 min-h-[120px] transition-all"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="bg-stone-900 text-white px-8 py-3 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-stone-800 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {submittingReview ? "Submitting..." : "Post Review"}
                  </button>
                </form>
              </div>
            )}

            <div className="space-y-8">
              {reviews.length === 0 ? (
                <div className="text-center py-12 bg-white/50 rounded-3xl border border-stone-100 border-dashed">
                  <p className="text-stone-400 text-xs italic">
                    No reviews yet. Be the first to share your thoughts!
                  </p>
                </div>
              ) : (
                reviews.map((review) => (
                  <div key={review.id} className="group relative">
                    {editingReviewId === review.id ? (
                      <div className="bg-white p-8 rounded-3xl border border-stone-300 shadow-md animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex justify-between items-center mb-6">
                          <h4 className="text-xs font-bold uppercase tracking-widest text-stone-800">
                            Edit Review
                          </h4>
                          <button
                            onClick={() => setEditingReviewId(null)}
                            className="text-stone-400 hover:text-stone-800 cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="space-y-6">
                          <div>
                            <div className="flex gap-2">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                  key={star}
                                  onClick={() =>
                                    setEditForm({ ...editForm, rating: star })
                                  }
                                  className="cursor-pointer"
                                >
                                  <Star
                                    className={`w-5 h-5 ${star <= editForm.rating ? "text-amber-400 fill-amber-400" : "text-stone-200"}`}
                                  />
                                </button>
                              ))}
                            </div>
                          </div>
                          <textarea
                            value={editForm.comment}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                comment: e.target.value,
                              })
                            }
                            className="w-full bg-stone-50 border border-stone-100 rounded-2xl p-4 text-stone-600 focus:outline-none focus:border-stone-300 min-h-[100px]"
                          />
                          <button
                            onClick={() => handleReviewUpdate(review.id)}
                            disabled={submittingReview}
                            className="bg-stone-900 text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest disabled:opacity-50 cursor-pointer"
                          >
                            {submittingReview ? "Updating..." : "Update Review"}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-sm border border-stone-100 transition-all hover:shadow-md relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex gap-1">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-stone-100"}`}
                              />
                            ))}
                          </div>

                          {eligibility.userId === review.user_id && (
                            <div className="flex gap-3">
                              <button
                                onClick={() => {
                                  setEditingReviewId(review.id);
                                  setEditForm({
                                    rating: review.rating,
                                    comment: review.comment || "",
                                  });
                                }}
                                className="text-stone-300 hover:text-stone-600 transition-colors cursor-pointer"
                                title="Edit review"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleReviewDelete(review.id)}
                                className="text-stone-300 hover:text-rose-500 transition-colors cursor-pointer"
                                title="Delete review"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <p className="text-stone-600 mb-6 leading-relaxed">
                          "{review.comment || "No comment provided."}"
                        </p>

                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center shrink-0 border border-stone-200">
                            {review.user?.image ? (
                              <img
                                src={review.user.image}
                                alt=""
                                className="w-full h-full rounded-full object-cover"
                              />
                            ) : (
                              <span className="text-[10px] font-bold text-stone-400 uppercase">
                                {review.user?.name?.charAt(0) || "U"}
                              </span>
                            )}
                          </div>
                          <div>
                            <p className="text-[10px] font-bold text-stone-800 tracking-widest uppercase">
                              {review.user?.name || "Verified User"}
                            </p>
                            <p className="text-[9px] text-stone-400 font-bold uppercase tracking-tight">
                              {new Date(review.created_at).toLocaleDateString(
                                undefined,
                                { month: "long", year: "numeric" },
                              )}
                            </p>
                          </div>
                        </div>

                        {review.admin_reply && (
                          <div className="mt-8 ml-4 pl-6 border-l-2 border-stone-100">
                            <div className="bg-stone-50 p-6 rounded-2xl relative">
                              <div className="absolute -left-[33px] top-6 w-6 h-[2px] bg-stone-100"></div>
                              <div className="flex items-center gap-2 mb-3">
                                <CheckCircle2 className="w-3 h-3 text-stone-800" />
                                <span className="text-[10px] font-bold text-gray-900 uppercase tracking-widest">
                                  Celestial Beauty
                                </span>
                              </div>
                              <p className="text-stone-500 text-sm leading-relaxed">
                                "{review.admin_reply}"
                              </p>
                              <p className="text-[8px] text-stone-300 font-bold uppercase tracking-widest mt-4">
                                Celestial Beauty Support
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            <div className="bg-stone-100 p-10 rounded-3xl border border-stone-200 text-center mt-12 transition-all hover:bg-stone-100 shadow-sm hover:shadow-md cursor-pointer group">
              <button className="text-xl md:text-2xl uppercase tracking-[0.4em] font-medium text-stone-500 group-hover:text-stone-900 transition-colors w-full h-full">
                Load More Reviews
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
