"use client";

import { useState, useEffect } from "react";
import { Loader2 } from "lucide-react";
import Link from "next/link";

interface Order {
  id: number;
  total_amount: string;
  order_status: string;
  payment_status: string;
  created_at: string;
  user: {
    name: string | null;
    email: string;
  } | null;
  order_items: any[];
}
import {
  Search,
  ChevronDown,
  Eye,
  Edit2,
  TrendingUp,
  AlertCircle,
  Clock,
  RotateCcw,
  MoreHorizontal,
} from "lucide-react";
import Pagination from "@/components/admin/Pagination";

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    pending: 0,
    processing: 0,
    cancelled: 0,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const pageSize = 5;

  async function fetchOrders() {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        search: debouncedSearch,
        status: selectedStatus,
        page: String(currentPage),
        pageSize: String(pageSize),
      });
      const res = await fetch(`/api/admin/orders?${params.toString()}`);
      const data = await res.json();
      setOrders(data.orders || []);
      setTotalOrders(data.total || 0);
      if (data.stats) {
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchOrders();
  }, [debouncedSearch, selectedStatus, currentPage]);

  const getInitials = (name: string | null) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };
  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Total Orders
            </span>
          </div>
          <div className="flex items-baseline gap-4">
            <h3 className="text-3xl font-bold text-gray-900">{totalOrders}</h3>
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-500">
              <TrendingUp size={14} />
              Active
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Pending
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-gray-900">
              {stats.pending}
            </h3>
            <span className="text-xs font-bold text-amber-500">
              Action needed
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Processing
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-gray-900">
              {stats.processing}
            </h3>
            <span className="text-xs font-bold text-blue-500">In Progress</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Cancelled
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <h3 className="text-3xl font-bold text-gray-900">
              {stats.cancelled}
            </h3>
            <span className="flex items-center gap-1 text-xs font-bold text-rose-500 uppercase tracking-tighter">
              <AlertCircle size={14} />
              Review
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search by order ID, customer, or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-100 transition-all"
          />
        </div>

        <div className="flex gap-3 w-full md:w-auto">
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="appearance-none pl-4 pr-10 py-3 bg-white border border-gray-200 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all cursor-pointer outline-none min-w-[140px]"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              size={16}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Order ID
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Customer
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Date
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Payment
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Fulfillment
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Total
                </th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2
                        className="animate-spin text-gray-400"
                        size={40}
                      />
                      <p className="text-gray-500 font-medium">
                        Loading orders...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-6 py-20 text-center text-gray-500"
                  >
                    No orders found.
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const { date, time } = formatDate(order.created_at);
                  const statusFormat =
                    order.order_status.charAt(0).toUpperCase() +
                    order.order_status.slice(1);
                  const paymentFormat =
                    order.payment_status.charAt(0).toUpperCase() +
                    order.payment_status.slice(1);

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-6 py-6 font-bold text-gray-900 text-sm">
                        #ORD-{order.id}
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-[10px] bg-gray-100 text-gray-600`}
                          >
                            {getInitials(order.user?.name || null)}
                          </div>
                          <div className="flex flex-col">
                            <span className="text-sm font-bold text-gray-900">
                              {order.user?.name || "Anonymous"}
                            </span>
                            <span className="text-[11px] text-gray-400">
                              {order.user?.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex flex-col">
                          <span className="text-[13px] text-gray-600 leading-tight">
                            {date}
                          </span>
                          <span className="text-[11px] text-gray-400">
                            {time}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 ${
                            order.payment_status === "paid"
                              ? "bg-emerald-50 text-emerald-600"
                              : order.payment_status === "failed"
                                ? "bg-rose-50 text-rose-600"
                                : "bg-gray-100 text-gray-600"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              order.payment_status === "paid"
                                ? "bg-emerald-500"
                                : order.payment_status === "failed"
                                  ? "bg-rose-500"
                                  : "bg-gray-400"
                            }`}
                          />
                          {paymentFormat}
                        </span>
                      </td>
                      <td className="px-6 py-6">
                        <span
                          className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                            order.order_status === "pending"
                              ? "bg-amber-50 text-amber-600"
                              : order.order_status === "delivered"
                                ? "bg-emerald-50 text-emerald-600"
                                : order.order_status === "shipped"
                                  ? "bg-blue-50 text-blue-600"
                                  : order.order_status === "processing"
                                    ? "bg-gray-100 text-gray-600"
                                    : "bg-rose-50 text-rose-600"
                          }`}
                        >
                          {statusFormat}
                        </span>
                      </td>
                      <td className="px-6 py-6 font-bold text-sm text-gray-900">
                        Rs {order.total_amount}
                      </td>
                      <td className="px-6 py-6">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/admin/orders/${order.id}`}
                            className="p-2 hover:bg-white rounded-lg transition-all text-gray-400 hover:text-gray-900 border border-transparent hover:border-gray-100 shadow-sm"
                          >
                            <Eye size={18} />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={totalOrders}
          pageSize={pageSize}
          currentItemsCount={orders.length}
          itemName="orders"
          onPageChange={setCurrentPage}
          loading={loading}
        />
      </div>
    </div>
  );
}
