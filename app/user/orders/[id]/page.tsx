import React from "react";
import Link from "next/link";
import {
  ChevronRight,
  Truck,
  Calendar,
  ArrowLeft,
  Printer,
} from "lucide-react";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";

export default async function OrderDetailPage(props: {
  params: Promise<{ id: string }>;
}) {
  const params = await props.params;
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/account/login");
  }

  const session = await prisma.session.findUnique({
    where: { token: sessionToken },
    include: { user: true },
  });

  if (!session || !session.user) {
    redirect("/account/login");
  }

  const orderIdInt = parseInt(params.id, 10);
  if (isNaN(orderIdInt)) {
    redirect("/user/orders");
  }

  const order = await prisma.orders.findFirst({
    where: {
      id: orderIdInt,
      user_id: session.user.id,
    },
    include: {
      order_items: {
        include: { product: true },
      },
      payment: true,
    },
  });

  if (!order) {
    redirect("/user/orders");
  }

  const displayOrderId = `#CB-${order.id}`;
  const statusFormatted =
    order.order_status.charAt(0).toUpperCase() + order.order_status.slice(1);

  const paymentMethod =
    order.payment && order.payment.length > 0
      ? `Paid via ${order.payment[0].payment_method.charAt(0).toUpperCase() + order.payment[0].payment_method.slice(1).toLowerCase()}`
      : "Payment pending";

  const totalAmount = order.total_amount.startsWith("Rs")
    ? order.total_amount
    : `Rs ${order.total_amount}`;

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
    <div className="min-h-screen bg-[#fafaf9] px-6 py-12 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
        <UserDashboardNav />

        <main className="flex-grow space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <Link
                href="/user/orders"
                className="flex items-center gap-2 text-base text-gray-500 hover:text-gray-900 transition-colors mb-2"
              >
                <ArrowLeft size={16} />
                Back to Orders
              </Link>
              <h1 className="text-3xl font-bold text-gray-900">
                Order {displayOrderId}
              </h1>
              <div className="flex items-center gap-4 text-base text-gray-500">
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
                    <Truck size={18} className="text-gray-400" />
                    Order Items
                  </h3>
                </div>
                <div className="divide-y divide-gray-100">
                  {order.order_items.map((item) => (
                    <div key={item.id} className="p-6 flex items-center gap-6">
                      <div className="w-20 h-20 bg-gray-50 rounded-xl border border-gray-100 flex-shrink-0 overflow-hidden flex items-center justify-center p-2">
                        <img
                          src={
                            item.product?.image_url || "/assets/placeholder.jpg"
                          }
                          alt={item.product?.name || "Product"}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-gray-900 text-lg truncate">
                          {item.product?.name || "Product Deleted"}
                        </h4>
                        <p className="text-base text-gray-500">
                          Unit Price: Rs {parseFloat(item.price).toFixed(2)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900 text-base">
                          x{item.quantity}
                        </p>
                        <p className="text-base text-gray-500 font-medium">
                          Rs{" "}
                          {(parseFloat(item.price) * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="p-6 bg-gray-50/30 space-y-3">
                  <div className="flex justify-between text-base text-gray-500">
                    <span>Subtotal</span>
                    <span className="text-gray-900 font-medium">
                      Rs {subtotal.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base text-gray-500">
                    <span>Shipping (Standard)</span>
                    <span className="text-emerald-600 font-bold uppercase text-[10px]">
                      Free
                    </span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t border-gray-100">
                    <span>Total Amount</span>
                    <span>{totalAmount}</span>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden p-6">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-4">
                  Payment Information
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                      Payment Status
                    </p>
                    <div className="flex items-center gap-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1.5 ${order.payment_status === "paid" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${order.payment_status === "paid" ? "bg-emerald-500" : "bg-amber-500"}`}
                        />
                        {order.payment_status.charAt(0).toUpperCase() +
                          order.payment_status.slice(1)}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                      Payment Method
                    </p>
                    <p className="text-base font-bold text-gray-900">
                      {paymentMethod}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 overflow-hidden">
                <h3 className="text-base font-bold text-gray-900 flex items-center gap-2 mb-6">
                  <ChevronRight
                    size={18}
                    className="text-gray-400 rotate-180"
                  />
                  Order Fulfillment
                </h3>

                <div className="space-y-6">
                  <div className="space-y-3">
                    <label className="text-xs font-bold text-gray-400 uppercase tracking-widest">
                      Order Status
                    </label>
                    <div className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl text-base font-bold">
                      {statusFormatted}
                    </div>
                  </div>

                  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                    <div className="flex gap-3">
                      <div className="p-2 bg-white rounded-lg border border-gray-100 shadow-sm h-fit">
                        <Truck size={20} className="text-gray-400" />
                      </div>
                      <div className="space-y-1 mt-1">
                        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                          Shipping Status
                        </p>
                        <p className="text-sm font-bold text-gray-900">
                          {order.order_status === "shipped" ||
                          order.order_status === "delivered"
                            ? "On The Way"
                            : "Awaiting Shipment"}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-6 space-y-6">
                <h3 className="text-base font-bold text-gray-900">
                  Delivery Details
                </h3>

                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="p-2 bg-gray-50 rounded-lg h-fit">
                      <Printer size={16} className="text-gray-400" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-0.5">
                        Shipping Address
                      </p>
                      <p className="text-base font-bold text-gray-900 leading-relaxed">
                        {order.shipping_address || "No address provided"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
