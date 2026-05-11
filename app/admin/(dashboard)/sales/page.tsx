"use client";

import React, { useState, useEffect } from "react";
import {
  Download,
  Filter,
  Calendar,
  Search,
  ChevronDown,
  MoreHorizontal,
  ArrowUpRight,
  ShoppingBag,
  Users,
  CreditCard,
  TrendingUp,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import Pagination from "@/components/admin/Pagination";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface SalesStats {
  totalRevenue: string;
  totalOrders: number;
  totalProductsSold: number;
  averageOrderValue: string;
}

interface SalesOrder {
  id: string;
  customer: string;
  email: string;
  products: string;
  quantity: number;
  amount: string;
  date: string;
  status: string;
  statusColor: string;
  raw_date: string;
}

export default function SalesReports() {
  const [orders, setOrders] = useState<SalesOrder[]>([]);
  const [stats, setStats] = useState<SalesStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("all");
  const [dateRange, setDateRange] = useState("last7days");
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [chartInterval, setChartInterval] = useState<"daily" | "weekly" | "monthly">("daily");
  const itemsPerPage = 5;

  const fetchSalesData = async () => {
    setLoading(true);
    try {
      let startDate = "";
      let endDate = new Date().toISOString();

      const now = new Date();
      if (dateRange === "today") {
        startDate = new Date(now.setHours(0, 0, 0, 0)).toISOString();
      } else if (dateRange === "last7days") {
        startDate = new Date(now.setDate(now.getDate() - 7)).toISOString();
      } else if (dateRange === "last30days") {
        startDate = new Date(now.setDate(now.getDate() - 30)).toISOString();
      } else if (dateRange === "thisMonth") {
        startDate = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
      } else if (dateRange === "lastMonth") {
        startDate = new Date(
          now.getFullYear(),
          now.getMonth() - 1,
          1,
        ).toISOString();
        endDate = new Date(
          now.getFullYear(),
          now.getMonth(),
          0,
          23,
          59,
          59,
        ).toISOString();
      }

      const query = new URLSearchParams({
        status: filterStatus,
        search: debouncedSearch,
        ...(startDate && { startDate }),
        ...(endDate && { endDate }),
      });

      const response = await fetch(`/api/admin/sales?${query}`);
      const data = await response.json();

      if (response.ok) {
        setOrders(data.orders);
        setStats(data.stats);
      }
    } catch (error) {
      console.error("Failed to fetch sales data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    fetchSalesData();
    setCurrentPage(1);
  }, [filterStatus, dateRange, debouncedSearch]);

  const summaryConfig = [
    {
      title: "Total Revenue",
      value: stats?.totalRevenue || "Rs 0",
      icon: <CreditCard className="text-blue-600" size={20} />,
      bg: "bg-blue-50",
      trend: "+12.5%",
    },
    {
      title: "Total Orders",
      value: stats?.totalOrders.toString() || "0",
      icon: <ShoppingBag className="text-purple-600" size={20} />,
      bg: "bg-purple-50",
      trend: "+8.2%",
    },
    {
      title: "Products Sold",
      value: stats?.totalProductsSold.toString() || "0",
      icon: <TrendingUp className="text-emerald-600" size={20} />,
      bg: "bg-emerald-50",
      trend: "+15.3%",
    },
    {
      title: "Avg. Order Value",
      value: stats?.averageOrderValue || "Rs 0",
      icon: <Users className="text-orange-600" size={20} />,
      bg: "bg-orange-50",
      trend: "-2.4%",
    },
  ];

  const getChartData = () => {
    const dataMap: { [key: string]: number } = {};
    const sortedOrders = [...orders].sort(
      (a, b) => new Date(a.raw_date).getTime() - new Date(b.raw_date).getTime()
    );

    sortedOrders.forEach((order) => {
      const date = new Date(order.raw_date);
      let key = "";

      if (chartInterval === "daily") {
        key = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
      } else if (chartInterval === "weekly") {
        const firstDay = new Date(date.setDate(date.getDate() - date.getDay()));
        key = `Week of ${firstDay.toLocaleDateString("en-US", { month: "short", day: "numeric" })}`;
      } else if (chartInterval === "monthly") {
        key = date.toLocaleDateString("en-US", { month: "short", year: "numeric" });
      }

      const amount = parseFloat(order.amount.replace("Rs ", "").replace(/,/g, ""));
      dataMap[key] = (dataMap[key] || 0) + amount;
    });

    const labels = Object.keys(dataMap);
    const dataValues = Object.values(dataMap);

    return {
      labels,
      datasets: [
        {
          label: "Revenue",
          data: dataValues,
          fill: true,
          backgroundColor: "rgba(120, 113, 108, 0.1)", // stone-500 equivalent with opacity
          borderColor: "#78716c", // stone-500
          borderWidth: 2,
          pointBackgroundColor: "#78716c",
          pointBorderColor: "#fff",
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6,
          tension: 0.4,
        },
      ],
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: "#1c1917",
        titleFont: { size: 12, weight: "bold" as const },
        bodyFont: { size: 12 },
        padding: 12,
        cornerRadius: 8,
        displayColors: false,
        callbacks: {
          label: (context: any) => `Rs ${context.parsed.y.toLocaleString()}`,
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 10, weight: "bold" as const }, color: "#a8a29e" },
      },
      y: {
        grid: { color: "#f5f5f4" },
        ticks: {
          font: { size: 10, weight: "bold" as const },
          color: "#a8a29e",
          callback: (value: any) => `Rs ${value >= 1000 ? value / 1000 + "k" : value}`,
        },
      },
    },
  };

  const totalPages = Math.max(1, Math.ceil(orders.length / itemsPerPage));
  const paginatedOrders = orders.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="p-4 md:p-8 space-y-8 max-w-[1600px] mx-auto min-h-screen">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryConfig.map((stat, i) => (
          <div
            key={i}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm transition-all hover:shadow-md group"
          >
            <div className="flex justify-between items-start mb-4">
              <div
                className={`p-3 rounded-xl ${stat.bg} group-hover:scale-110 transition-transform`}
              >
                {stat.icon}
              </div>
              <span
                className={`text-[10px] font-bold px-2 py-1 rounded-full ${stat.trend.startsWith("+") ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"}`}
              >
                {stat.trend}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                {stat.title}
              </p>
              <h2 className="text-2xl font-bold text-gray-900 font-serif">
                {stat.value}
              </h2>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm transition-all hover:shadow-md">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
          <div>
            <h3 className="text-lg font-bold text-gray-900 font-serif">Sales Analytics</h3>
            <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">Revenue trends over time</p>
          </div>
          <div className="flex bg-gray-50 p-1 rounded-xl border border-gray-100">
            {(["daily", "weekly", "monthly"] as const).map((interval) => (
              <button
                key={interval}
                onClick={() => setChartInterval(interval)}
                className={`px-4 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-lg transition-all cursor-pointer ${
                  chartInterval === interval
                    ? "bg-white text-stone-600 shadow-sm border border-gray-100"
                    : "text-gray-400 hover:text-gray-600"
                }`}
              >
                {interval}
              </button>
            ))}
          </div>
        </div>
        <div className="h-[300px] w-full mt-4">
          <Line data={getChartData()} options={chartOptions as any} />
        </div>
      </div>

      <div className="bg-white p-4 md:p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          <div className="relative group w-full sm:w-64">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors"
              size={18}
            />
            <input
              type="text"
              placeholder="Search orders or customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full h-11 pl-12 pr-4 bg-gray-50 border border-transparent rounded-xl text-sm focus:bg-white focus:border-black outline-none transition-all"
            />
          </div>

          <div className="flex items-center gap-2 h-11 px-4 bg-gray-50 rounded-xl border border-transparent hover:border-gray-200 transition-all cursor-pointer">
            <Calendar size={18} className="text-gray-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-sm font-bold text-gray-700 outline-none cursor-pointer"
            >
              <option value="today">Today</option>
              <option value="last7days">Last 7 Days</option>
              <option value="last30days">Last 30 Days</option>
              <option value="thisMonth">This Month</option>
              <option value="lastMonth">Last Month</option>
              <option value="all">All Time</option>
            </select>
          </div>

          <div className="flex items-center gap-2 h-11 px-4 bg-gray-50 rounded-xl border border-transparent hover:border-gray-200 transition-all cursor-pointer">
            <Filter size={18} className="text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-transparent text-sm font-bold text-gray-700 outline-none cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="delivered">Delivered</option>
              <option value="shipped">Shipped</option>
              <option value="processing">Processing</option>
              <option value="pending">Pending</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="text-xs font-bold text-gray-400 uppercase tracking-widest">
          Showing {orders.length} transactions
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-y border-gray-100">
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  Order ID
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  Customer
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400">
                  Products
                </th>
                <th className="px-4 md:px-6 py-3 text-[10px] uppercase font-bold text-gray-400 text-center">
                  Qty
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
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-8 py-32 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <Loader2
                        className="animate-spin text-gray-300"
                        size={40}
                      />
                      <p className="text-sm font-medium text-gray-400 italic">
                        Generating your report...
                      </p>
                    </div>
                  </td>
                </tr>
              ) : paginatedOrders.length > 0 ? (
                paginatedOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-gray-50/30 transition-colors group cursor-pointer"
                  >
                    <td className="px-4 md:px-6 py-3">
                      <Link
                        href={`/admin/orders/${order.id.replace("#ORD-", "")}`}
                        className="text-sm font-bold text-black  hover:underline transition-colors"
                      >
                        {order.id}
                      </Link>
                    </td>
                    <td className="px-4 md:px-6 py-3 ">
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-gray-900">
                          {order.customer}
                        </span>
                        <span className="text-[10px] font-medium text-gray-400">
                          {order.email}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 md:px-6 py-3 ">
                      <span
                        className="text-sm font-medium text-gray-600 truncate block max-w-[200px]"
                        title={order.products}
                      >
                        {order.products}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3  text-center text-sm font-bold text-gray-500">
                      {order.quantity}
                    </td>
                    <td className="px-4 md:px-6 py-3  text-sm font-medium text-gray-400">
                      {order.date}
                    </td>
                    <td className="px-4 md:px-6 py-3  text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-[10px] font-bold capitalize ${order.statusColor}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-4 md:px-6 py-3 text-sm font-black text-gray-900">
                      {order.amount}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-8 py-16 text-center text-gray-400 font-serif italic"
                  >
                    No sales records found for the selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={orders.length}
          pageSize={itemsPerPage}
          currentItemsCount={paginatedOrders.length}
          itemName="entries"
          onPageChange={setCurrentPage}
          loading={loading}
        />
      </div>
    </div>
  );
}
