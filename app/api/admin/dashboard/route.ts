import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await prisma.session.findUnique({
      where: { token: sessionToken },
      include: { user: true },
    });

    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // 1. Total Revenue (Paid Orders)
    const paidOrders = await prisma.orders.findMany({
      where: { payment_status: "paid" },
      select: { total_amount: true },
    });

    const totalRevenue = paidOrders.reduce((sum, order) => {
      const amount =
        parseFloat(order.total_amount.replace(/[^0-9.]/g, "")) || 0;
      return sum + amount;
    }, 0);

    // 2. Total Orders
    const totalOrdersCount = await prisma.orders.count();

    // 3. New Customers
    const now = new Date();
    const firstDayOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newCustomersCount = await prisma.user.count({
      where: {
        role: "Customer",
        created_at: { gte: firstDayOfMonth },
      },
    });

    // 4. Low Stock Items
    const lowStockCount = await prisma.product.count({
      where: { stock: { lt: 10 } },
    });

    // 5. Recent Orders
    const recentOrders = await prisma.orders.findMany({
      take: 5,
      orderBy: { created_at: "desc" },
      include: {
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    // 6. Sales Analytics
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      d.setHours(0, 0, 0, 0);
      return d;
    }).reverse();

    const salesByDay = await Promise.all(
      last7Days.map(async (day) => {
        const nextDay = new Date(day);
        nextDay.setDate(day.getDate() + 1);

        const orders = await prisma.orders.findMany({
          where: {
            created_at: {
              gte: day,
              lt: nextDay,
            },
            payment_status: "paid",
          },
          select: { total_amount: true },
        });

        const total = orders.reduce((sum, order) => {
          const amount =
            parseFloat(order.total_amount.replace(/[^0-9.]/g, "")) || 0;
          return sum + amount;
        }, 0);

        return {
          day: day.toLocaleDateString("en-US", { weekday: "short" }),
          amount: total,
        };
      }),
    );

    const maxSalesAmount = Math.max(...salesByDay.map((s) => s.amount), 1000);

    return NextResponse.json({
      stats: {
        totalRevenue: totalRevenue.toLocaleString("en-IN", {
          style: "currency",
          currency: "NPR",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }),
        totalOrders: totalOrdersCount,
        newCustomers: newCustomersCount,
        lowStock: lowStockCount,
        revenueGrowth: "+12.5%",
        ordersGrowth: "+8.2%",
        customersGrowth: "-2.1%",
      },
      recentOrders: recentOrders.map((order) => ({
        id: `#ORD-${order.id}`,
        customer: order.user?.name || "Guest",
        initials: (order.user?.name || "G")
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase(),
        date: new Date(order.created_at).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        status:
          order.order_status.charAt(0).toUpperCase() +
          order.order_status.slice(1),
        amount: parseFloat(
          order.total_amount.replace(/[^0-9.]/g, ""),
        ).toLocaleString("en-IN", {
          style: "currency",
          currency: "NPR",
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }),
        statusColor: getStatusColor(order.order_status),
      })),
      maxChartValue: maxSalesAmount,
      chartData: salesByDay.map((d) => ({
        day: d.day,
        value: d.amount,
        height: `${Math.max(10, (d.amount / maxSalesAmount) * 100)}%`,
      })),
    });
  } catch (error) {
    console.error("Dashboard Stats Error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "pending":
      return "bg-yellow-100 text-yellow-700";
    case "completed":
    case "delivered":
      return "bg-green-100 text-green-700";
    case "shipped":
      return "bg-blue-100 text-blue-700";
    case "processing":
      return "bg-gray-100 text-gray-700";
    case "cancelled":
      return "bg-red-100 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}
