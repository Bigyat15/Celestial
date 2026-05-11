"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X, ShoppingCart, Search, User } from "lucide-react";
import SearchSidebar from "./SearchSidebar";

export default function Navbar({
  storeName = "Celestial Beauty",
  announcement = "Get the Glow You Deserve ✨ Shop Now!",
}: {
  storeName?: string;
  announcement?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [cartQuantity, setCartQuantity] = useState(0);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<{
    name: string | null;
    email: string;
  } | null>(null);

  const loadProfile = async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch (error) {
      console.error("Failed to load profile:", error);
      setUser(null);
    }
  };

  const handleLogout = async () => {
    try {
      const res = await fetch("/api/account/signout", { method: "POST" });
      if (res.ok) {
        setUser(null);
        setCartQuantity(0);
        setIsMenuOpen(false);
        router.push("/");
      }
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const loadCart = async () => {
    try {
      const res = await fetch("/api/cart", {
        cache: "no-store",
        credentials: "include",
      });

      if (res.status === 401) {
        setCartQuantity(0);
        return;
      }

      const data = await res.json();

      const totalQuantity = data.cart_items?.reduce(
        (sum: number, item: { quantity: number }) => sum + item.quantity,
        0,
      );

      setCartQuantity(totalQuantity || 0);
    } catch (error) {
      console.error("Failed to load cart:", error);
      setCartQuantity(0);
    }
  };

  useEffect(() => {
    loadProfile();
    loadCart();

    const handleCartUpdate = () => loadCart();
    window.addEventListener("cart-updated", handleCartUpdate);

    return () => {
      window.removeEventListener("cart-updated", handleCartUpdate);
    };
  }, [pathname]);

  // Close menu when pathname changes
  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;

  return (
    <>
      <div className="sticky top-0 left-0 w-full z-50">
        <div className="bg-stone-500 text-white text-center p-2 text-sm font-bold">
          {announcement}
        </div>

        <nav className="flex justify-between items-center px-4 md:px-8 py-6 md:py-8 shadow-md bg-white text-gray-600 text-xl uppercase h-24">
          <div className="md:hidden flex items-center flex-1">
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-gray-600 focus:outline-none"
            >
              {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
            </button>
          </div>

          <div className="hidden md:flex gap-8 flex-1">
            <Link className="hover:underline" href="/shop">
              Shop
            </Link>
            <Link className="hover:underline" href="/about">
              About
            </Link>
            <Link className="hover:underline" href="/future">
              Future
            </Link>
          </div>

          {/* Center Logo */}
          <div className="font-bold text-xl md:text-2xl text-center flex-1 whitespace-nowrap">
            <Link href="/homesection">{storeName}</Link>
          </div>

          {/* Desktop Right Links / Mobile Cart Icon */}
          <div className="flex gap-4 md:gap-8 items-center flex-1 justify-end">
            <button
              onClick={() => setSearchOpen(true)}
              className="hidden md:block hover:underline text-gray-600 uppercase text-xl font-normal bg-transparent border-none p-0 cursor-pointer"
            >
              Search
            </button>

            <div className="hidden md:block">
              {user ? (
                <Link className="hover:underline" href="/user/dashboard">
                  Account
                </Link>
              ) : (
                <Link className="hover:underline" href="/account/login">
                  Account
                </Link>
              )}
            </div>

            <Link
              className="hover:underline flex items-center gap-2"
              href="/cart"
            >
              <span className="hidden md:inline">Cart ({cartQuantity})</span>
              <span className="md:hidden relative">
                <ShoppingCart size={24} />
                {cartQuantity > 0 && (
                  <span className="absolute -top-2 -right-2 bg-stone-500 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {cartQuantity}
                  </span>
                )}
              </span>
            </Link>
          </div>
        </nav>

        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 w-full bg-white shadow-xl border-t border-stone-100 animate-in slide-in-from-top duration-300">
            <div className="flex flex-col p-8 gap-6 text-xl uppercase font-light">
              <Link
                href="/shop"
                className="hover:text-stone-500 transition-colors"
              >
                Shop
              </Link>
              <Link
                href="/about"
                className="hover:text-stone-500 transition-colors"
              >
                About
              </Link>
              <Link
                href="/future"
                className="hover:text-stone-500 transition-colors"
              >
                Future
              </Link>
              <div className="h-px bg-stone-100 my-2"></div>
              <button
                onClick={() => {
                  setSearchOpen(true);
                  setIsMenuOpen(false);
                }}
                className="flex items-center gap-4 text-left uppercase text-xl hover:text-stone-500"
              >
                <Search size={20} /> Search
              </button>
              {user ? (
                <>
                  <Link
                    href="/user/dashboard"
                    className="flex items-center gap-4 hover:text-stone-500"
                  >
                    <User size={20} /> Dashboard
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-4 text-left uppercase text-xl text-stone-400 hover:text-red-500"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  href="/account/login"
                  className="flex items-center gap-4 hover:text-stone-500"
                >
                  <User size={20} /> Login
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
      <SearchSidebar isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
