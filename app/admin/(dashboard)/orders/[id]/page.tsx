"use client";

import { useState, useEffect, use } from "react";
import {
  ChevronLeft,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Package,
  CreditCard,
  Truck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface OrderItem {
  id: number;
  quantity: number;
  price: string;
  product: {
    name: string;
    image_url: string;
    price: string;
  } | null;
}

interface Order {
  id: number;
  total_amount: string;
  order_status: string;
  payment_status: string;
  created_at: string;
  shipping_address: string;
  user: {
    name: string | null;
    email: string;
    phone: string | null;
    address: string | null;
  } | null;
  order_items: OrderItem[];
  payment: any[];
}

export default function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  async function fetchOrder() {
    try {
      setLoading(true);
      const res = await fetch(`/api/admin/orders/${id}`);
      if (!res.ok) throw new Error("Failed to fetch order");
      const data = await res.json();
      setOrder(data);
    } catch (error) {
      console.error("Error fetching order:", error);
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(
    field: "order_status" | "payment_status",
    value: string,
  ) {
    try {
      setUpdating(true);
      const res = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: value }),
      });
      if (!res.ok) throw new Error("Failed to update status");
      const updatedOrder = await res.json();
      setOrder((prev) => (prev ? { ...prev, [field]: value } : null));
    } catch (error) {
      console.error("Error updating status:", error);
      alert("Failed to update status");
    } finally {
      setUpdating(false);
    }
  }

  useEffect(() => {
    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-gray-400" size={48} />
        <p className="text-gray-500 font-medium">Loading order details...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-2xl font-bold text-gray-900">Order not found</h2>
        <Link
          href="/admin/orders"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Back to all orders
        </Link>
      </div>
    );
  }

  const subtotal = order.order_items.reduce(
    (acc, item) => acc + parseFloat(item.price) * item.quantity,
    0,
  );
  const formattedDate = new Date(order.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/admin/orders"
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 transition-colors mb-2"
          >
            <ArrowLeft size={16} />
            Back to Orders
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">
            Order #ORD-{order.id}
          </h1>
          <div className="flex items-center gap-4 text-sm text-gray-500">
            <span className="flex items-center gap-1.5">
              <Calendar size={14} />
              {formattedDate}
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
            <span>{order.order_items.length} items</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Package size={18} className="text-gray-400" />
                Order Items
              </h3>
            </div>
            <div className="divide-y divide-gray-100">
              {order.order_items.map((item) => (
                <div key={item.id} className="p-6 flex items-center gap-6">
                  <div className="w-20 h-20 bg-gray-50 rounded-xl border border-gray-100 flex-shrink-0 overflow-hidden relative">
                    {item.product?.image_url ? (
                      <Image
                        src={item.product.image_url}
                        alt={item.product.name}
                        fill
                        className="object-cover p-2"
                        sizes="80px"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center p-2 relative">
                        <Image
                          src="/assets/placeholder.jpg"
                          alt="Placeholder"
                          fill
                          className="object-cover"
                          sizes="80px"
                        />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-base truncate">
                      {item.product?.name || "Product Deleted"}
                    </h4>
                    <p className="text-sm text-gray-500">
                      Unit Price: Rs {parseFloat(item.price).toFixed(2)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">x{item.quantity}</p>
                    <p className="text-sm text-gray-500 font-medium">
                      Rs {(parseFloat(item.price) * item.quantity).toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 bg-gray-50/30 space-y-3">
              <div className="flex justify-between text-sm text-gray-500">
                <span>Subtotal</span>
                <span className="text-gray-900 font-medium">
                  Rs {subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>Shipping (Standard)</span>
                <span className="text-emerald-600 font-bold uppercase text-[10px]">
                  Free
                </span>
              </div>
              <div className="flex justify-between text-lg font-bold text-gray-900 pt-3 border-t border-gray-100">
                <span>Total Amount</span>
                <span>Rs {parseFloat(order.total_amount).toFixed(2)}</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-6">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-4">
              <CreditCard size={18} className="text-gray-400" />
              Payment Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Payment Status
                </p>
                <div className="flex items-center gap-4">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-bold inline-flex items-center gap-1.5 ${order.payment_status === "paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${order.payment_status === "paid" ? "bg-emerald-500" : "bg-amber-500"}`}
                    />
                    {order.payment_status.charAt(0).toUpperCase() +
                      order.payment_status.slice(1)}
                  </span>
                  <select
                    value={order.payment_status}
                    disabled={updating}
                    onChange={(e) =>
                      updateStatus("payment_status", e.target.value)
                    }
                    className="text-xs font-bold text-gray-600 outline-none bg-transparent cursor-pointer hover:text-gray-900"
                  >
                    <option value="pending">Pending</option>
                    <option value="paid">Paid</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Payment Method
                </p>
                <p className="text-sm font-bold text-gray-900">
                  {order.payment[0]?.payment_method || "Direct Credit"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2 mb-6">
              <ChevronLeft size={18} className="text-gray-400 rotate-180" />
              Order Fulfillment
            </h3>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Update Order Status
                </label>
                <select
                  value={order.order_status}
                  disabled={updating}
                  onChange={(e) => updateStatus("order_status", e.target.value)}
                  className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-bold outline-none focus:ring-2 focus:ring-gray-100 transition-all cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <div className="flex gap-3">
                  <div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm h-fit">
                    <Truck size={20} className="text-gray-400" />
                  </div>
                  <div className="space-y-1 mt-1">
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-none">
                      Shipping Label
                    </p>
                    <p className="text-[11px] font-bold text-gray-900">
                      {order.order_status === "shipped" ||
                      order.order_status === "delivered"
                        ? "Generated"
                        : "Awaiting Shipment"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
            <h3 className="text-sm font-bold text-gray-900">
              Customer Details
            </h3>

            <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-600">
                {order.user?.name
                  ?.split(" ")
                  .map((n) => n[0])
                  .join("")
                  .toUpperCase()
                  .slice(0, 2) || "??"}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-gray-900 truncate">
                  {order.user?.name || "Anonymous User"}
                </p>
                <p className="text-[11px] text-gray-400 font-medium">
                  Customer since 2024
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="p-2 bg-gray-50 rounded-lg h-fit">
                  <Mail size={16} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
                    Contact Email
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {order.user?.email}
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="p-2 bg-gray-50 rounded-lg h-fit">
                  <Phone size={16} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
                    Phone Number
                  </p>
                  <p className="text-sm font-bold text-gray-900">
                    {order.user?.phone || "No phone provided"}
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="p-2 bg-gray-50 rounded-lg h-fit">
                  <MapPin size={16} className="text-gray-400" />
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">
                    Shipping Address
                  </p>
                  <p className="text-sm font-bold text-gray-900 leading-relaxed">
                    {order.shipping_address}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
