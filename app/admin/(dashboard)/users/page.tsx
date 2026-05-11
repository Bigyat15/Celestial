"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Users,
  UserCheck,
  Hourglass,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  TrendingUp,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Info,
  Eye,
} from "lucide-react";
import Link from "next/link";
import Pagination from "@/components/admin/Pagination";

interface User {
  id: number;
  name: string | null;
  email: string;
  role: string | null;
  status: string;
  created_at: string;
}

interface Stats {
  totalUsers: number;
  activeUsers: number;
  newThisWeek: number;
  growth: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<Stats | null>(null);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [deleteModal, setDeleteModal] = useState<User | null>(null);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error";
  } | null>(null);

  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  const showToast = (
    message: string,
    type: "success" | "error" = "success",
  ) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(
        `/api/admin/users?query=${search}&role=all&page=${currentPage}&limit=${pageSize}`,
      );
      const data = await res.json();
      if (res.ok) {
        setUsers(data.users);
        setStats(data.stats);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (userId: number, currentStatus: string) => {
    const newStatus = currentStatus === "Active" ? "Suspended" : "Active";
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status: newStatus }),
      });
      if (res.ok) {
        setUsers(
          users.map((u) => (u.id === userId ? { ...u, status: newStatus } : u)),
        );

        if (stats) {
          setStats({
            ...stats,
            activeUsers:
              newStatus === "Active"
                ? stats.activeUsers + 1
                : stats.activeUsers - 1,
          });
        }
        showToast(`User status changed to ${newStatus}`);
      } else {
        const data = await res.json();
        showToast(data.message || "Could not update user status", "error");
      }
    } catch (error) {
      showToast("A server error occurred while updating the status", "error");
    }
  };

  const confirmDelete = async () => {
    if (!deleteModal) return;
    try {
      const res = await fetch(`/api/admin/users?userId=${deleteModal.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== deleteModal.id));
        if (stats) {
          setStats({
            ...stats,
            totalUsers: stats.totalUsers - 1,
            activeUsers:
              deleteModal.status === "Active"
                ? stats.activeUsers - 1
                : stats.activeUsers,
          });
        }
        setDeleteModal(null);
        showToast("User account deleted successfully");
      } else {
        const data = await res.json();
        showToast(data.message || "Failed to delete user", "error");
      }
    } catch (error) {
      showToast("A server error occurred while deleting the user", "error");
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers();
    }, 300);
    return () => clearTimeout(timer);
  }, [search, currentPage]);

  const getInitials = (name: string | null) => {
    if (!name) return "??";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Total Users
            </span>
            <div className="p-2 bg-gray-50 rounded-xl group-hover:bg-gray-100 transition-colors">
              <Users size={18} className="text-gray-400" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
              {loading ? "..." : stats?.totalUsers || 0}
            </h3>
            <div className="flex items-center gap-1">
              <span
                className={`${parseFloat(stats?.growth || "0") >= 0 ? "text-emerald-500" : "text-rose-500"} font-bold text-xs flex items-center gap-0.5`}
              >
                <TrendingUp size={12} />
                {stats?.growth}%
              </span>
              <span className="text-gray-400 text-xs">vs last month</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Active Users
            </span>
            <div className="p-2 bg-emerald-50 rounded-xl group-hover:bg-emerald-100 transition-colors">
              <UserCheck size={18} className="text-emerald-600" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
              {loading ? "..." : stats?.activeUsers || 0}
            </h3>
            <span className="text-gray-400 text-xs block">
              100% engagement rate
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              New This Week
            </span>
            <div className="p-2 bg-blue-50 rounded-xl group-hover:bg-blue-100 transition-colors">
              <UserPlus size={18} className="text-blue-600" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
              {loading ? "..." : stats?.newThisWeek || 0}
            </h3>
            <div className="flex items-center gap-1 text-emerald-500 font-bold text-xs">
              <TrendingUp size={12} />
              Recently{" "}
              <span className="text-gray-400 font-normal ml-0.5">added</span>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="flex justify-between items-start mb-4">
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">
              Admin Users
            </span>
            <div className="p-2 bg-amber-50 rounded-xl group-hover:bg-amber-100 transition-colors">
              <Hourglass size={18} className="text-amber-600" />
            </div>
          </div>
          <div className="space-y-2">
            <h3 className="text-3xl font-bold text-gray-900 tracking-tight">
              {users.filter((u) => u.role === "Admin").length}
            </h3>
            <p className="text-gray-400 text-xs">Current active admins</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="flex flex-1 gap-4 items-center w-full">
          <div className="relative w-full md:w-96">
            <Search
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search users by name, email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-gray-100 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
        <div className="overflow-x-auto flex-1 relative">
          {loading && (
            <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
              <Loader2 className="animate-spin text-gray-400" size={32} />
            </div>
          )}
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 whitespace-nowrap py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-8">
                  User
                </th>
                <th className="px-6 whitespace-nowrap py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Role
                </th>
                <th className="px-6 whitespace-nowrap py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Status
                </th>
                <th className="px-6 whitespace-nowrap py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                  Registration Date
                </th>
                <th className="px-6 whitespace-nowrap py-5 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right pr-8">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-gray-50/30 transition-colors group/row"
                >
                  <td className="px-6 py-5 pl-8">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-[10px] tracking-tighter bg-gray-50 text-gray-600 border border-gray-100`}
                      >
                        {getInitials(user.name)}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="text-sm font-bold text-gray-900 hover:text-blue-600 transition-colors cursor-pointer"
                        >
                          {user.name || "Unnamed User"}
                        </Link>
                        <span className="text-[11px] text-gray-400 group-hover/row:text-gray-500 transition-colors">
                          {user.email}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-gray-600">
                      {user.role || "Customer"}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span
                      className={`px-4 py-1.5 rounded-full text-[11px] font-bold tracking-tight ${user.status === "Active" ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500"}`}
                    >
                      {user.status}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <span className="text-sm font-medium text-gray-600">
                      {new Date(user.created_at).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-right pr-8">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleStatusChange(user.id, user.status)}
                        className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg border transition-all shadow-sm ${user.status === "Active" ? "bg-white text-rose-600 border-rose-100 hover:bg-rose-50" : "bg-white text-emerald-600 border-emerald-100 hover:bg-emerald-50"}`}
                      >
                        {user.status === "Active" ? "Suspend" : "Activate"}
                      </button>
                      <Link
                        href={`/admin/users/${user.id}`}
                        className="p-2.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all border border-transparent hover:border-blue-100"
                      >
                        <Eye size={18} />
                      </Link>
                      <button
                        onClick={() => setDeleteModal(user)}
                        className="p-2.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {!loading && users.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-6 py-10 text-center text-gray-400 italic font-serif"
                  >
                    No users found matching your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          currentPage={currentPage}
          totalItems={pagination?.total || 0}
          pageSize={pageSize}
          currentItemsCount={users.length}
          itemName="users"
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
          <div className="relative bg-white rounded-3xl shadow-xl w-full max-w-sm p-8 text-center animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trash2 size={32} />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2 font-serif">
              Delete Account?
            </h2>
            <p className="text-sm text-gray-500 mb-8 leading-relaxed">
              This action cannot be undone. All data associated with this
              explorer will be permanently erased.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal(null)}
                className="flex-1 px-6 py-3 text-sm font-bold text-gray-400 hover:bg-gray-50 rounded-xl transition-colors uppercase tracking-widest"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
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
