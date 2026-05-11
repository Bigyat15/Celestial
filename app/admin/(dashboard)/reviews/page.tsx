"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  Star,
  MessageSquare,
  Send,
  Trash2,
  ExternalLink,
  Search,
  Filter,
  CheckCircle2,
  X,
} from "lucide-react";
import Link from "next/link";
import Pagination from "@/components/admin/Pagination";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingTo, setReplyingTo] = useState<number | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const [deleteModal, setDeleteModal] = useState<any | null>(null);

  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await fetch("/api/admin/reviews", {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        setReviews(data);
      }
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = async (reviewId: number) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/admin/reviews/reply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reviewId, reply: replyText }),
      });

      if (res.ok) {
        setReplyingTo(null);
        setReplyText("");
        showToast("Reply sent successfully");
      } else {
        showToast("Failed to send reply", "error");
      }
    } catch (error) {
      console.error("Reply error:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteModal) return;
    try {
      const res = await fetch(`/api/reviews/${deleteModal.id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (res.ok) {
        await fetchReviews();
        setDeleteModal(null);
        showToast("Review deleted successfully");
      }
    } catch (error) {
      console.error("Delete error:", error);
    }
  };

  const filteredReviews = reviews.filter(
    (review) =>
      review.product?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.user?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.comment?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const paginatedReviews = filteredReviews.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  if (loading)
    return (
      <div className="p-8 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
      </div>
    );

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-10">
        <div>

          <p className="text-gray-600 text-xl mt-1 ">
            Manage and respond to customer feedback
          </p>
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between bg-gray-50/50">
          <div className="relative w-full md:w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search products, users, or comments..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 transition-all"
            />
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredReviews.length === 0 ? (
            <div className="p-20 text-center">
              <Star className="w-12 h-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-400">
                No reviews found matching your criteria
              </p>
            </div>
          ) : (
            paginatedReviews.map((review) => (
              <div
                key={review.id}
                className="p-8 hover:bg-gray-50/30 transition-colors"
              >
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="lg:w-1/4">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-16 h-16 bg-gray-50 rounded-xl border border-gray-100 flex-shrink-0 overflow-hidden relative">
                        {review.product?.image_url ? (
                          <Image
                            src={review.product.image_url}
                            alt={review.product.name || "Product"}
                            fill
                            className="object-cover p-1.5"
                            sizes="64px"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center p-1.5 relative">
                            <Image
                              src="/assets/placeholder.jpg"
                              alt="Placeholder"
                              fill
                              className="object-cover"
                              sizes="64px"
                            />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-gray-900 truncate uppercase tracking-tighter">
                          {review.product?.name}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-bold text-gray-800">
                        {review.user?.name || "Client"}
                      </p>
                      <p className="text-xs text-gray-400">
                        {review.user?.email}
                      </p>
                    </div>
                  </div>

                  <div className="lg:flex-1">
                    <div className="flex items-center gap-1 mb-3">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${i < review.rating ? "text-amber-400 fill-amber-400" : "text-gray-200"}`}
                        />
                      ))}
                      <span className="text-[10px] text-gray-400 ml-2 font-bold uppercase tracking-widest">
                        {new Date(review.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-gray-600 leading-relaxed mb-6 italic bg-gray-50 p-4 rounded-2xl border border-gray-100">
                      "{review.comment || "No comment provided."}"
                    </p>

                    <div className="space-y-4">
                      {review.admin_reply ? (
                        <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm relative group/reply">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
                              <span className="text-[10px] font-bold text-gray-900 uppercase tracking-widest">
                                Celestial Beauty
                              </span>
                              <span className="text-[9px] text-gray-400">
                                {new Date(
                                  review.admin_replied_at,
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            <button
                              onClick={() => {
                                setReplyingTo(review.id);
                                setReplyText(review.admin_reply);
                              }}
                              className="text-[10px] text-gray-400 hover:text-gray-900 font-bold uppercase tracking-widest cursor-pointer"
                            >
                              Edit
                            </button>
                          </div>
                          <p className="text-sm text-gray-500 font-medium">
                            "{review.admin_reply}"
                          </p>
                        </div>
                      ) : (
                        replyingTo !== review.id && (
                          <button
                            onClick={() => setReplyingTo(review.id)}
                            className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-gray-900 transition-colors uppercase tracking-[0.2em] cursor-pointer"
                          >
                            <MessageSquare className="w-3 h-3" /> Add Reply
                          </button>
                        )
                      )}

                      {replyingTo === review.id && (
                        <div className="space-y-3 animate-in fade-in slide-in-from-top-2 duration-200">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write your response as Celestial Beauty..."
                            className="w-full bg-white border border-gray-200 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900/5 min-h-[100px]"
                          />
                          <div className="flex gap-3">
                            <button
                              onClick={() => handleReplySubmit(review.id)}
                              disabled={submitting || !replyText.trim()}
                              className="bg-gray-900 text-white px-6 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-gray-800 disabled:opacity-50 cursor-pointer"
                            >
                              {submitting ? "Sending..." : "Send Reply"}
                            </button>
                            <button
                              onClick={() => {
                                setReplyingTo(null);
                                setReplyText("");
                              }}
                              className="text-[10px] text-gray-400 font-bold uppercase tracking-widest hover:text-gray-900 cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 flex items-start">
                    <button
                      onClick={() => setDeleteModal(review)}
                      className="p-2 text-gray-300 hover:text-rose-500 transition-colors cursor-pointer"
                      title="Delete review"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        <Pagination
          currentPage={currentPage}
          totalItems={filteredReviews.length}
          pageSize={pageSize}
          currentItemsCount={paginatedReviews.length}
          itemName="reviews"
          onPageChange={setCurrentPage}
          loading={loading}
        />
      </div>

      {deleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setDeleteModal(null)}
          />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="w-12 h-12 bg-red-50 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Trash2 size={24} />
            </div>
            <h2 className="text-lg font-bold text-gray-900 mb-2">
              Delete Review?
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              This action cannot be undone. Permanent removal.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="flex-1 px-4 py-2 text-sm text-white bg-rose-300 hover:bg-rose-400 rounded-lg font-medium cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[100] animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div
            className={`flex items-center gap-3 px-6 py-3 rounded-2xl shadow-2xl border ${
              toast.type === "success"
                ? "bg-white border-emerald-100 text-emerald-900"
                : "bg-white border-red-100 text-red-900"
            }`}
          >
            {toast.type === "success" ? (
              <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-500">
                <CheckCircle2 size={18} />
              </div>
            ) : (
              <div className="w-8 h-8 rounded-full bg-red-50 flex items-center justify-center text-red-500">
                <X size={18} />
              </div>
            )}
            <p className="text-sm font-bold tracking-tight">{toast.message}</p>
          </div>
        </div>
      )}
    </div>
  );
}
