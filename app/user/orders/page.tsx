import React from "react";
import Link from "next/link";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";

const tabs = ["All Orders", "Processing", "Shipped", "Delivered", "Returns"];

const getStatusColor = (status: string) => {
  switch (status) {
    case "delivered":
      return "bg-green-500";
    case "shipped":
      return "bg-yellow-400";
    case "processing":
      return "bg-blue-400";
    case "cancelled":
      return "bg-red-400";
    case "pending":
    default:
      return "bg-gray-400";
  }
};

const formatStatus = (status: string) => {
  return status.charAt(0).toUpperCase() + status.slice(1);
};

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export default async function OrdersPage(props: Props) {
  const searchParams = await props.searchParams;
  const currentTab =
    typeof searchParams.tab === "string" ? searchParams.tab : "All Orders";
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

  let statusFilter: any = undefined;
  if (currentTab !== "All Orders") {
    if (currentTab === "Returns") {
      statusFilter = "cancelled";
    } else {
      statusFilter = currentTab.toLowerCase();
    }
  }

  const userOrders = await prisma.orders.findMany({
    where: {
      user_id: session.user.id,
      ...(statusFilter && { order_status: statusFilter }),
    },
    include: { order_items: true },
    orderBy: { created_at: "desc" },
  });

  const mappedOrders = userOrders.map((order) => {
    const itemCount = order.order_items.reduce(
      (sum, item) => sum + item.quantity,
      0,
    );
    return {
      id: `#CB-${order.id}`,
      date: new Intl.DateTimeFormat("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      }).format(new Date(order.created_at)),
      status: formatStatus(order.order_status),
      statusColor: getStatusColor(order.order_status),
      items: `${itemCount} item${itemCount !== 1 ? "s" : ""}`,
      total: order.total_amount.startsWith("Rs")
        ? order.total_amount
        : `Rs ${order.total_amount}`,
      rawId: order.id,
    };
  });

  return (
    <div className="min-h-screen bg-[#fafaf9] px-4 sm:px-6 py-5 sm:py-12 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-8 lg:gap-12">
        <UserDashboardNav />

        <main className="flex-grow">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-8 sm:mb-12 gap-6 sm:gap-0">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-gray-400 mb-2">
                Account
              </p>
              <h1 className="text-3xl sm:text-5xl font-serif italic text-gray-800">
                My Orders
              </h1>
            </div>
            <div className="flex gap-4 w-full sm:w-auto">
              <Link
                href="/shop"
                className="w-full sm:w-auto px-6 py-3 bg-[#7a6a5d] text-xs uppercase tracking-widest text-white hover:bg-[#6a5a4d] transition-colors flex items-center justify-center"
              >
                Continue Shopping
              </Link>
            </div>
          </div>

          <div className="border-b border-gray-100 flex gap-6 sm:gap-10 mb-8 overflow-x-auto no-scrollbar">
            {tabs.map((tab, index) => {
              const isActive = currentTab === tab;
              return (
                <Link
                  key={tab}
                  href={`/user/orders?tab=${tab}`}
                  className={`pb-4 text-xs sm:text-sm uppercase tracking-widest transition-colors relative whitespace-nowrap ${
                    isActive
                      ? "text-gray-800 font-medium"
                      : "text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {tab}
                  {isActive && (
                    <div className="absolute bottom-0 left-0 w-full h-0.5 bg-[#7a6a5d]" />
                  )}
                </Link>
              );
            })}
          </div>

          <div className="bg-white shadow-sm border border-gray-50 overflow-x-auto mb-8">
            {mappedOrders.length === 0 ? (
              <div className="p-12 text-center text-gray-500 font-serif italic">
                You have not placed any orders yet.
              </div>
            ) : (
              <table className="w-full text-left min-w-[700px]">
                <thead>
                  <tr className="border-b border-gray-100 uppercase text-[11px] sm:text-xs tracking-[0.15em] text-gray-400">
                    <th className="px-8 py-6 font-medium">Order ID</th>
                    <th className="px-8 py-6 font-medium">Date</th>
                    <th className="px-8 py-6 font-medium">Status</th>
                    <th className="px-8 py-6 font-medium">Items</th>
                    <th className="px-8 py-6 font-medium">Total</th>
                    <th className="px-8 py-6 font-medium text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {mappedOrders.map((order) => (
                    <tr
                      key={order.rawId}
                      className="text-sm text-gray-700 hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-8 py-6 font-medium">{order.id}</td>
                      <td className="px-8 py-6 text-gray-500">{order.date}</td>
                      <td className="px-8 py-6">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${order.statusColor}`}
                          />
                          {order.status}
                        </div>
                      </td>
                      <td className="px-8 py-6 text-gray-500">{order.items}</td>
                      <td className="px-8 py-6 font-medium">{order.total}</td>
                      <td className="px-8 py-6 text-right">
                        <Link
                          href={`/user/orders/${order.rawId}`}
                          className="text-xs uppercase tracking-widest font-bold text-gray-800 hover:underline underline-offset-4"
                        >
                          View Details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {mappedOrders.length > 0 && (
              <div className="px-8 py-6 border-t border-gray-50 flex flex-col sm:flex-row justify-between items-center bg-white gap-4 sm:gap-0">
                <p className="text-xs text-gray-400 uppercase tracking-widest">
                  Showing 1 to {mappedOrders.length} of {mappedOrders.length}{" "}
                  orders
                </p>
                <div className="flex gap-2">
                  <button className="p-2 border border-gray-100 text-gray-300 rounded cursor-not-allowed">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="15 18 9 12 15 6"></polyline>
                    </svg>
                  </button>
                  <button className="p-2 border border-gray-100 text-gray-400 hover:border-gray-300 rounded">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polyline points="9 18 15 12 9 6"></polyline>
                    </svg>
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="bg-[#f2ede9]/30 p-8 sm:p-12 flex flex-col lg:flex-row justify-between items-center gap-6">
            <div className="text-center lg:text-left">
              <h3 className="text-lg sm:text-xl font-serif text-gray-800 mb-2 font-medium">
                Need help with an order?
              </h3>
              <p className="text-sm text-gray-400">
                Our beauty advisors are here to assist you.
              </p>
            </div>
            <Link
              href="/contact"
              className="w-full sm:w-auto px-10 py-4 bg-white border border-gray-100 text-xs uppercase tracking-[0.2em] text-gray-600 font-medium hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap flex items-center justify-center"
            >
              Contact Support
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
