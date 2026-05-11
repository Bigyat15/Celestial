"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronRight } from "lucide-react";

const navLinks = [
    { name: "Overview", href: "/user/dashboard" },
    { name: "My Orders", href: "/user/orders" },
    { name: "Wishlist", href: "/user/wishlist" },
    { name: "Addresses", href: "/user/address" },
    { name: "Live Chat", href: "/user/chat" },
    { name: "Settings", href: "/user/settings" },
];

export default function UserDashboardNav() {

    const pathname = usePathname();

    return (
        <aside className="w-full lg:w-64 flex-shrink-0">
            <nav className="mb-10 overflow-x-auto no-scrollbar scrollbar-hide pb-2 lg:pb-0">
                <ul className="flex lg:flex-col space-y-0 lg:space-y-1 gap-4 lg:gap-0 whitespace-nowrap min-w-max lg:min-w-0">
                    {navLinks.map((item) => {
                        const isActive = pathname === item.href || (pathname?.startsWith(item.href + "/") && item.href !== "/user/dashboard");
                        return (
                            <li key={item.name}>
                                <Link
                                    href={item.href}
                                    className={`flex justify-between items-center px-4 py-3 text-base sm:text-lg transition-colors border-l-2 ${isActive
                                        ? "bg-white border-gray-800 text-gray-900 shadow-sm font-medium"
                                        : "border-transparent text-gray-500 hover:text-gray-900"
                                        }`}
                                >
                                    {item.name}
                                    {isActive && <ChevronRight size={14} className="text-gray-400" />}
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            </nav>


            <div className="bg-[#f2ede9] p-6 text-center hidden lg:block">
                <h3 className="font-serif italic text-xl mb-1 text-gray-800">Summer Glow</h3>
                <p className="text-sm uppercase tracking-widest text-gray-500 mb-4">The new collection is here.</p>
                <div className="relative aspect-square mb-4 overflow-hidden">
                    <img
                        src="/assets/headerlogo.jpg"
                        alt="Summer Glow Collection"
                        className="w-full h-full object-cover grayscale-[0.2]"
                    />
                </div>
                <Link
                    href="/shop"
                    className="text-sm uppercase tracking-widest underline underline-offset-4 text-gray-800 hover:text-black"
                >
                    Shop Collection
                </Link>
            </div>
        </aside>
    );
}
