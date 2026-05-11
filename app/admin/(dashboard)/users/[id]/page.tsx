"use client";

import React, { useState, useEffect, use } from "react";
import {
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Package,
  CreditCard,
  User,
  Shield,
  Activity,
  ArrowLeft,
  Loader2,
  Trash2,
  AlertCircle,
  ShoppingBag,
  ExternalLink,
  CheckCircle2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface UserDetail {
  id: number;
  name: string | null;
  email: string;
  phone: string | null;
  role: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  addresses: any[];
  orders: any[];
  stats: {
    totalSpent: number;
    orderCount: number;
  };
}

export default function UserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUserDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/users/${id}`);
      if (!res.ok) throw new Error("Failed to fetch user");
      const data = await res.json();
      setUser(data);
    } catch (error) {
      console.error("Error fetching user details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async () => {
    if (!user) return;
    const newStatus = user.status === "Active" ? "Suspended" : "Active";
    try {
      setUpdating(true);
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id, status: newStatus }),
      });
      if (res.ok) {
        setUser({ ...user, status: newStatus });
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setUpdating(false);
    }
  };
  const handleDeleteUser = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/admin/users?userId=${user.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setIsDeleteModalOpen(false);
        showToast("User account deleted successfully");
        setTimeout(() => {
          router.push("/admin/users");
        }, 2000);
      } else {
        const data = await res.json();
        showToast(data.message || "Failed to delete user", "error");
      }
    } catch (error) {
      showToast("An error occurred during deletion", "error");
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-gray-400" size={48} />
        <p className="text-gray-500 font-medium font-serif italic">
          Curating user intelligence...
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-gray-100 max-w-2xl mx-auto my-20 shadow-sm">
        <AlertCircle size={48} className="mx-auto text-gray-300 mb-6" />
        <h2 className="text-2xl font-bold text-gray-900 font-serif">
          User not found
        </h2>
        <p className="text-gray-500 mt-2 font-medium">
          The digital explorer you're looking for seems to have vanished.
        </p>
        <Link
          href="/admin/users"
          className="mt-8 inline-block px-8 py-3 bg-[#2d2d2d] text-white rounded-xl font-bold shadow-lg hover:bg-black transition-all transform active:scale-95"
        >
          Back to Explorers
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <Link
            href="/admin/users"
            className="flex items-center gap-2 text-xs font-bold text-gray-400 hover:text-black uppercase tracking-widest transition-colors mb-4 group w-fit"
          >
            <ArrowLeft
              size={16}
              className="group-hover:-translate-x-1 transition-transform"
            />
            Back to User Management
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-white border border-gray-100 shadow-sm rounded-2xl flex items-center justify-center text-2xl font-bold text-gray-400 font-serif translate-y-[-2px]">
              {user.name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase()
                .slice(0, 2) || "??"}
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 font-serif">
                {user.name || "Anonymous User"}
              </h1>
              <div className="flex items-center gap-4 text-xs font-bold text-gray-400 uppercase tracking-widest mt-1">
                <span className="flex items-center gap-1.5">
                  <Calendar size={14} className="text-gray-300" />
                  Registered {new Date(user.created_at).toLocaleDateString()}
                </span>
                <span className="w-1 h-1 rounded-full bg-gray-200" />
                <span
                  className={`flex items-center gap-1.5 ${user.status === "Active" ? "text-emerald-500" : "text-rose-500"}`}
                >
                  <Activity size={14} />
                  {user.status}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleStatusChange}
            disabled={updating}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl font-bold text-sm transition-all shadow-sm border ${
              user.status === "Active"
                ? "bg-white text-rose-500 border-rose-100 hover:bg-rose-50"
                : "bg-white text-emerald-500 border-emerald-100 hover:bg-emerald-50"
            }`}
          >
            {updating
              ? "Updating..."
              : user.status === "Active"
                ? "Suspend User"
                : "Activate User"}
          </button>
          <button 
            onClick={() => setIsDeleteModalOpen(true)}
            className="p-3 bg-white text-gray-400 hover:text-rose-500 hover:bg-rose-50 rounded-xl transition-all border border-gray-100 hover:border-rose-100 shadow-sm"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="space-y-8">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-2">
              <div className="p-2 bg-blue-50 w-fit rounded-lg">
                <ShoppingBag size={18} className="text-blue-500" />
              </div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Total Orders
              </p>
              <h3 className="text-2xl font-bold text-gray-900">
                {user.stats.orderCount}
              </h3>
            </div>
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm space-y-2">
              <div className="p-2 bg-emerald-50 w-fit rounded-lg">
                <CreditCard size={18} className="text-emerald-500" />
              </div>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Total Spent
              </p>
              <h3 className="text-2xl font-bold text-gray-900">
                Rs {user.stats.totalSpent.toLocaleString()}
              </h3>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-8 space-y-8">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <User size={18} className="text-gray-400" />
              Account Intelligence
            </h3>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="p-3 bg-gray-50 rounded-2xl h-fit border border-gray-100">
                  <Mail size={18} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                    Email Address
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {user.email}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-3 bg-gray-50 rounded-2xl h-fit border border-gray-100">
                  <Phone size={18} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                    Phone Network
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {user.phone || "No digital link provided"}
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="p-3 bg-gray-50 rounded-2xl h-fit border border-gray-100">
                  <Shield size={18} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">
                    Security Role
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-gray-900">
                      {user.role || "Customer"}
                    </span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden flex flex-col h-full">
            <div className="px-8 py-6 border-b border-gray-100 bg-white flex items-center justify-between">
              <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2 font-serif">
                <Package size={18} className="text-gray-400" />
                Recent Ventures
              </h3>
              <Link
                href="/admin/orders"
                className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
              >
                Explore All <ExternalLink size={12} />
              </Link>
            </div>

            <div className="flex-1">
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="bg-gray-50/50">
                      <th className="px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        Order ID
                      </th>
                      <th className="px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        Date
                      </th>
                      <th className="px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">
                        Status
                      </th>
                      <th className="px-8 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {user.orders.map((order) => (
                      <tr
                        key={order.id}
                        className="hover:bg-gray-50/30 transition-colors group"
                      >
                        <td className="px-8 py-5">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors"
                          >
                            #ORD-{order.id}
                          </Link>
                        </td>
                        <td className="px-8 py-5 text-sm font-medium text-gray-500">
                          {new Date(order.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-8 py-5 text-center">
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase ${
                              order.order_status === "delivered"
                                ? "bg-emerald-50 text-emerald-600"
                                : order.order_status === "pending"
                                  ? "bg-amber-50 text-amber-600"
                                  : "bg-gray-50 text-gray-500"
                            }`}
                          >
                            {order.order_status}
                          </span>
                        </td>
                        <td className="px-8 py-5 text-right font-bold text-gray-900 text-sm">
                          Rs {parseFloat(order.total_amount).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {user.orders.length === 0 && (
                      <tr>
                        <td colSpan={4} className="px-8 py-20 text-center">
                          <div className="space-y-3">
                            <ShoppingBag
                              size={40}
                              className="mx-auto text-gray-100"
                            />
                            <p className="text-sm font-medium text-gray-400 font-serif italic">
                              This user has yet to embark on a retail voyage.
                            </p>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="px-8 py-6 bg-gray-50/20 border-t border-gray-100 text-right">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                Data synchronized @ {new Date().toLocaleTimeString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {isDeleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setIsDeleteModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-sm p-8 text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2 font-serif">
              Delete Account?
            </h2>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              This action cannot be undone. All data associated with this explorer will be permanently erased.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setIsDeleteModalOpen(false)}
                className="flex-1 px-6 py-3 text-sm font-bold text-gray-400 hover:bg-gray-50 rounded-xl transition-colors uppercase tracking-widest"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteUser}
                className="flex-1 px-6 py-3 text-sm font-bold text-white bg-rose-400 hover:bg-rose-500 rounded-xl transition-all shadow-lg shadow-rose-100 uppercase tracking-widest"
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
