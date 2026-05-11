"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    Package,
    ShoppingCart,
    Users,
    Settings,
    ChartPie,
    Info,
    MessageCircle,
    Star
} from "lucide-react";

export default function AdminSidebarNav() {
    const pathname = usePathname();

    const menuItems = [
        { icon: <LayoutDashboard size={20} />, label: "Dashboard", href: "/admin" },
        { icon: <Package size={20} />, label: "Product Management", href: "/admin/products" },
        { icon: <ShoppingCart size={20} />, label: "Order Management", href: "/admin/orders", badge: "New" },
        { icon: <MessageCircle size={20} />, label: "Live Chat", href: "/admin/chat", badge: "New" },
        { icon: <Star size={20} />, label: "Review Management", href: "/admin/reviews" },
        { icon: <ChartPie size={20} />, label: "Sales & Reports", href: "/admin/sales" },
        { icon: <Users size={20} />, label: "User Management", href: "/admin/users" },
    ];

    const systemItems = [
        { icon: <Info size={20} />, label: "Contact Settings", href: "/admin/settings/contact" },
        { icon: <Settings size={20} />, label: "Settings", href: "/admin/settings" },
    ];

    const isActive = (href: string) => {
        if (href === "/admin") {
            return pathname === "/admin";
        }
        if (href === "/admin/settings") {
            return pathname === "/admin/settings";
        }
        return pathname ? pathname.startsWith(href) : false;
    };

    return (
        <div className="flex-1 px-4">
            <div className="mb-8">
                <h3 className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-4 px-4">
                    Main Menu
                </h3>
                <nav className="space-y-1">
                    {menuItems.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all ${active
                                    ? "bg-[#2d2d2d] text-white shadow-lg"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    {item.icon}
                                    <span className="text-sm font-medium">{item.label}</span>
                                </div>
                                {item.badge && (
                                    <span className="bg-[#eef2ff] text-[#4f46e5] text-[10px] font-bold px-2 py-0.5 rounded-full">
                                        {item.badge}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div>
                <h3 className="text-[10px] uppercase tracking-wider text-gray-400 font-bold mb-4 px-4">
                    System
                </h3>
                <nav className="space-y-1">
                    {systemItems.map((item) => {
                        const active = isActive(item.href);
                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${active
                                    ? "bg-[#2d2d2d] text-white shadow-lg"
                                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                                    }`}
                            >
                                {item.icon}
                                <span className="text-sm font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}
