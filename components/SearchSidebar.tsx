"use client";

import { ProductCard } from "@/components/ProductCard";
import Link from "next/link";
import { useEffect, useState } from "react";

interface Product {
  id: number;
  name: string;
  price: string;
  image_url?: string;
  slug: string;
}

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function SearchSidebar({ isOpen, onClose }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchSearchResults = async () => {
      if (!query.trim()) {
        setProducts([]);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `/api/products?search=${encodeURIComponent(query)}`,
        );
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch search results:", error);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchSearchResults();
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  const suggestions = [
    "CeraVe Moisturizing Lotion",
    "Ginseng Essence Water",
    "Centella Ampoule",
    "Blush",
    "Eyeshadow Palette",
    "Lip Tint",
  ];

  const goToProduct = (id: number | string) => {
    if (typeof id === "string") {
      setQuery(id);
      return;
    }
    window.location.href = `/shop/productdescription/${id}`;
  };

  return (
    <>
      {isOpen && (
        <div onClick={onClose} className="fixed inset-0 bg-black/55 z-50" />
      )}

      <div
        className={`fixed top-0 right-0 h-full w-full sm:w-[520px] bg-white z-50 shadow-2xl transform transition-transform duration-300 overflow-y-auto
        ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-8 py-6 border-b border-gray-200">
          <h2 className="text-xl tracking-wide font-medium">Search</h2>

          <button
            onClick={onClose}
            className="text-2xl font-light hover:opacity-60"
          >
            ×
          </button>
        </div>

        <div className="px-8 py-6">
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="w-full text-lg bg-transparent border-b border-gray-400 pb-3 focus:outline-none"
          />
        </div>

        {query === "" && (
          <div className="px-8 pb-6">
            <p className="text-sm uppercase tracking-wider text-gray-500 mb-4">
              Popular searches
            </p>

            <ul className="space-y-3 text-lg">
              {suggestions.map((item, index) => (
                <li
                  key={index}
                  onClick={() => goToProduct(item)}
                  className="cursor-pointer hover:opacity-60 transition"
                >
                  {item}
                </li>
              ))}
            </ul>

            <Link
              href="/contact"
              className="block mt-6 text-lg underline underline-offset-4 hover:opacity-70"
            >
              Contact Us
            </Link>
          </div>
        )}

        {query !== "" && (
          <div className="px-8 pb-10 space-y-4">
            {loading ? (
              <p className="text-gray-400 text-center pt-10">Searching...</p>
            ) : products.length === 0 ? (
              <p className="text-gray-400 text-center pt-10">
                No products found
              </p>
            ) : (
              <div className="flex flex-col gap-4">
                {products.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 cursor-pointer group"
                    onClick={() => goToProduct(product.id)}
                  >
                    <img
                      src={product.image_url || "/placeholder.png"}
                      alt={product.name}
                      className="w-16 h-16 object-cover rounded shadow-sm group-hover:opacity-80 transition"
                    />

                    <div className="flex flex-col">
                      <span className="text-gray-900 text-lg font-medium group-hover:underline transition">
                        {product.name}
                      </span>
                      <span className="text-stone-500 text-sm font-bold">
                        Rs {product.price}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );
}
