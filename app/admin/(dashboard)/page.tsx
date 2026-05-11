"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Truck,
  UserPlus,
  AlertTriangle,
  Plus,
  PenLine,
  ChevronRight,
  MoreHorizontal,
  ChevronDown,
  Banknote,
  Loader2,
} from "lucide-react";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Bar } from "react-chartjs-2";

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler,
);

interface Stats {
  totalRevenue: string;
  totalOrders: number;
  newCustomers: number;
  lowStock: number;
  revenueGrowth: string;
  ordersGrowth: string;
  customersGrowth: string;
}

interface RecentOrder {
  id: string;
  customer: string;
  initials: string;
  date: string;
  status: string;
  amount: string;
  statusColor: string;
}

interface ChartData {
  day: string;
  value: number;
  height: string;
}

export default function AdminDashboard() {
  const [data, setData] = useState<{
    stats: Stats;
    recentOrders: RecentOrder[];
    chartData: ChartData[];
    maxChartValue: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await fetch("/api/admin/dashboard");
        const result = await response.json();
        if (response.ok) {
          setData(result);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const statsConfig = [
    {
      title: "Total Revenue",
      value: data?.stats.totalRevenue || "Rs 0",
      change: data?.stats.revenueGrowth,
      trend: "up",
      icon: <Banknote className="text-gray-400" size={24} />,
      bg: "bg-gray-50",
    },
    {
      title: "Total Orders",
      value: data?.stats.totalOrders.toString() || "0",
      change: data?.stats.ordersGrowth,
      trend: "up",
      icon: <Truck className="text-gray-400" size={24} />,
      bg: "bg-gray-50",
    },
    {
      title: "New Customers",
      value: data?.stats.newCustomers.toString() || "0",
      change: data?.stats.customersGrowth,
      trend: data?.stats.customersGrowth.startsWith("-") ? "down" : "up",
      icon: <UserPlus className="text-gray-400" size={24} />,
      bg: "bg-gray-50",
    },
    {
      title: "Low Stock Items",
      value: data?.stats.lowStock.toString() || "0",
      link: "View Inventory >",
      icon: <AlertTriangle className="text-red-500" size={24} />,
      bg: "bg-red-50",
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="animate-spin text-gray-400" size={48} />
      </div>
    );
  }

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#1a1a1a",
        padding: 12,
        titleFont: { size: 10 },
        bodyFont: { size: 12, weight: "bold" as const },
        displayColors: false,
        callbacks: {
          label: (context: any) => `Rs ${context.raw.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: { size: 10, weight: "bold" as const },
          color: "#9ca3af",
        },
      },
      y: {
        grid: {
          color: "#f3f4f6",
        },
        ticks: {
          font: { size: 10, weight: "bold" as const },
          color: "#9ca3af",
          callback: (value: any) =>
            value >= 1000 ? `${value / 1000}k` : value,
        },
      },
    },
  };

  const chartLabels = data?.chartData.map((d) => d.day) || [];
  const chartValues = data?.chartData.map((d) => d.value) || [];

  const chartContentData = {
    labels: chartLabels,
    datasets: [
      {
        data: chartValues,
        backgroundColor: chartLabels.map((_, i) =>
          i === chartLabels.length - 1 ? "#1a1a1a" : "#f3f4f6",
        ),
        hoverBackgroundColor: "#2d2d2d",
        borderRadius: 6,
        barThickness: 32,
      },
    ],
  };

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1600px] mx-auto">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {statsConfig.map((stat, i) => (
          <div
            key={i}
            className="bg-white p-5 md:p-6 rounded-2xl border border-gray-100 shadow-sm flex justify-between items-start transition-all hover:shadow-md"
          >
            <div className="space-y-1 overflow-hidden">
              <p className="text-[10px] md:text-xs font-semibold text-gray-400 uppercase tracking-tight truncate">
                {stat.title}
              </p>
              <h2
                className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-900 font-serif"
                title={stat.value}
              >
                {stat.value}
              </h2>
              {stat.change && (
                <div className="flex items-center gap-1 flex-wrap">
                  {stat.trend === "up" ? (
                    <TrendingUp size={14} className="text-green-500" />
                  ) : (
                    <TrendingDown size={14} className="text-red-500" />
                  )}
                  <span
                    className={`text-[10px] md:text-xs font-bold ${stat.trend === "up" ? "text-green-500" : "text-red-500"}`}
                  >
                    {stat.change}
                  </span>
                  <span className="text-[10px] text-gray-400 font-medium">
                    vs last month
                  </span>
                </div>
              )}
              {stat.link && (
                <Link
                  href="/admin/products"
                  className="text-[10px] md:text-xs font-bold text-gray-900 underline block pb-1"
                >
                  {stat.link}
                </Link>
              )}
            </div>
            <div
              className={`p-2 md:p-3 rounded-xl md:rounded-2xl ${stat.bg} flex-shrink-0 ml-2`}
            >
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
        <div className="lg:col-span-2 bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col min-h-[450px]">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <h3 className="text-lg md:text-xl font-bold font-serif text-gray-900">
              Sales Analytics
            </h3>
            <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs md:text-sm font-medium text-gray-600 uppercase tracking-wider">
              Last 7 Days
            </div>
          </div>

          <div className="flex-1 w-full h-full min-h-[300px]">
            <Bar options={chartOptions} data={chartContentData} />
          </div>
        </div>

        <div className="space-y-6 md:space-y-8">
          <div className="bg-white p-6 md:p-8 rounded-3xl border border-gray-100 shadow-sm">
            <h3 className="text-lg md:text-xl font-bold font-serif text-gray-900 mb-6 md:mb-8">
              Admin Actions
            </h3>
            <div className="space-y-4">
              <Link
                href="/admin/products"
                className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all group"
              >
                <div className="flex items-center gap-4 text-left">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-100 transition-colors">
                    <Plus size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">
                      Manage Products
                    </h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                      Catalog
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className="text-gray-300 group-hover:text-gray-600 transition-colors"
                />
              </Link>

              <Link
                href="/admin/settings"
                className="w-full flex items-center justify-between p-4 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all group"
              >
                <div className="flex items-center gap-4 text-left">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl group-hover:bg-purple-100 transition-colors">
                    <PenLine size={18} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-gray-900">
                      Store Settings
                    </h4>
                    <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">
                      Configuration
                    </p>
                  </div>
                </div>
                <ChevronRight
                  size={16}
                  className="text-gray-300 group-hover:text-gray-600 transition-colors"
                />
              </Link>
            </div>

            <div className="mt-8 md:mt-12 pt-8 border-t border-gray-50">
              <h5 className="text-[10px] uppercase tracking-widest text-gray-400 font-bold mb-6">
                System Health
              </h5>
              <div className="flex gap-4">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1 shadow-[0_0_10px_rgba(16,185,129,0.3)] animate-pulse"></div>
                <div>
                  <h6 className="text-[13px] font-bold text-gray-900">
                    API Servers Online
                  </h6>
                  <p className="text-[11px] font-medium text-gray-400 leading-relaxed mt-1">
                    Latency: 42ms • Uptime: 99.9%
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h3 className="text-lg md:text-xl font-bold font-serif text-gray-900">
            Recent Orders
          </h3>
          <Link
            href="/admin/orders"
            className="text-xs font-bold text-stone-500 hover:text-stone-700 transition-colors underline underline-offset-4"
          >
            View All Orders
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-y border-gray-100">
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  ID
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  Customer
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  Date
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400 text-center">
                  Status
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  Amount
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400 text-right">
                  Action
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data?.recentOrders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-gray-50/30 transition-colors group"
                >
                  <td className="px-4 md:px-6 py-3.5 text-sm font-bold text-gray-900">
                    {order.id}
                  </td>
                  <td className="px-4 md:px-6 py-3.5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-50 border border-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-500 group-hover:bg-white group-hover:border-gray-200 transition-all">
                        {order.initials}
                      </div>
                      <span className="text-sm font-medium text-gray-600 truncate max-w-[120px]">
                        {order.customer}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-sm font-medium text-gray-400">
                    {order.date}
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold ${order.statusColor}`}
                    >
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-sm font-bold text-gray-900">
                    {order.amount}
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-right">
                    <Link
                      href={`/admin/orders/${order.id.replace("#ORD-", "")}`}
                      className="p-2 inline-block text-gray-400 hover:text-gray-900 transition-colors"
                    >
                      <MoreHorizontal size={18} />
                    </Link>
                  </td>
                </tr>
              ))}
              {data?.recentOrders.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-8 py-16 text-center text-gray-400 font-serif italic"
                  >
                    No recent orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
