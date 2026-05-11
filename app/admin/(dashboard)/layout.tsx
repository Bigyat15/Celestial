"use client";
import { ReactNode } from "react";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

import AdminSidebarNav from "@/components/admin/AdminSidebarNav";
import AdminHeader from "@/components/admin/AdminHeader";
import LogoutButton from "@/components/admin/LogoutButton";
import AdminNotificationHandler from "@/components/admin/AdminNotificationHandler";

async function checkAdminAuth() {
  const isLoggedIn = true;
  if (!isLoggedIn) redirect("/admin/login");
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-[#f8f9fa] font-sans relative">
      <AdminNotificationHandler />
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={`w-72 bg-white border-r border-gray-200 flex flex-col fixed inset-y-0 left-0 z-50 transition-transform duration-300 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="p-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold tracking-widest text-[#1a1a1a] font-serif">
            CELESTIAL
          </h2>
          <button
            className="md:hidden p-2 text-gray-500 hover:text-black"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X size={20} />
          </button>
        </div>

        <AdminSidebarNav />

        <div className="p-6 border-t border-gray-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#f3e8ff] flex items-center justify-center text-[#9333ea] font-bold">
              ER
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-gray-900 leading-none">
                Esina Rantija
              </span>
              <span className="text-xs text-gray-500 mt-1">Super Admin</span>
            </div>
          </div>
          <LogoutButton />
        </div>
      </aside>

      <div className="flex-1 flex flex-col md:ml-72 min-w-0">
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-gray-200 sticky top-0 z-30">
          <h2 className="text-sm font-bold tracking-widest text-[#1a1a1a] font-serif">
            CELESTIAL
          </h2>
          <button
            className="p-2 text-gray-500 hover:text-black"
            onClick={() => setIsSidebarOpen(true)}
          >
            <Menu size={24} />
          </button>
        </header>

        <AdminHeader />

        <main className="flex-1 overflow-x-hidden">{children}</main>

        <footer className="p-8 pt-5 flex justify-center mt-auto">
          <p className="text-sm text-gray-400">
            © 2025 Celestial Beauty Admin. All rights reserved.
          </p>
        </footer>
      </div>
    </div>
  );
}
