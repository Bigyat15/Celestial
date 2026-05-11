"use client";

import { usePathname } from "next/navigation";

export default function AdminHeader() {
  const pathname = usePathname() ?? "";

  const getTitle = () => {
    if (pathname === "/admin") return "Dashboard Overview";
    if (pathname.startsWith("/admin/products")) return "Product Management";
    if (pathname.startsWith("/admin/orders")) return "Order Management";
    if (pathname.startsWith("/admin/sales")) return "Sales & Reports";
    if (pathname.startsWith("/admin/users")) return "User Management";
    if (pathname.startsWith("/admin/reviews")) return "Review Management";
    if (pathname === "/admin/settings/contact") return "Contact Settings";
    if (pathname.startsWith("/admin/settings")) return "System Settings";
    return "Admin Panel";
  };

  return (
    <header className="h-20 bg-white/80 backdrop-blur-md border-b border-gray-200 sticky top-0 z-10 flex items-center justify-between px-8">
      <h1 className="text-2xl font-bold text-gray-900 font-serif">
        {getTitle()}
      </h1>
    </header>
  );
}
