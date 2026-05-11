"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import UserDashboardNav from '@/components/user-dashboard/UserDashboardNav';

interface WishlistItem {
    id: number;
    productId: number;
    name: string;
    category: string;
    price: string;
    image: string;
}

export default function WishlistPage() {
    const [items, setItems] = useState<WishlistItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [addingToCartId, setAddingToCartId] = useState<number | null>(null);
    const [addingAll, setAddingAll] = useState(false);


    useEffect(() => {
        const fetchWishlist = async () => {
            try {
                const res = await fetch("/api/wishlist");
                if (res.status === 401) {
                    window.location.href = "/account/login";
                    return;
                }
                const data = await res.json();
                setItems(data.items || []);
            } catch (error) {
                console.error("Failed to fetch wishlist:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchWishlist();
    }, []);


    const handleDelete = async (itemId: number) => {
        setDeletingId(itemId);
        try {
            const res = await fetch(`/api/wishlist/${itemId}`, {
                method: "DELETE",
            });
            if (res.ok) {

                setItems((prev) => prev.filter((item) => item.id !== itemId));
            }
        } catch (error) {
            console.error("Failed to delete wishlist item:", error);
        } finally {
            setDeletingId(null);
        }
    };


    const handleAddToBag = async (e: React.MouseEvent, item: WishlistItem) => {
        e.stopPropagation();
        setAddingToCartId(item.productId);
        try {
            await fetch("/api/cart", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ productId: item.productId, quantity: 1 }),
            });
            await fetch(`/api/wishlist/${item.id}`, {
                method: "DELETE",
            });
            setItems((prev) => prev.filter((i) => i.id !== item.id));
            window.dispatchEvent(new Event("cart-updated"));
        } catch (error) {
            console.error("Failed to add item to cart:", error);
        } finally {
            setAddingToCartId(null);
        }
    };


    const handleAddAllToBag = async () => {
        setAddingAll(true);
        try {
            for (const item of items) {
                await fetch("/api/cart", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ productId: item.productId, quantity: 1 }),
                });
                await fetch(`/api/wishlist/${item.id}`, {
                    method: "DELETE",
                });
            }
            setItems([]);
            window.dispatchEvent(new Event("cart-updated"));
        } catch (error) {
            console.error("Failed to add items to cart:", error);
        } finally {
            setAddingAll(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#fafaf9] px-6 py-12 lg:px-24">
            <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12">


                <UserDashboardNav />


                <main className="flex-grow">


                    <div className="flex justify-between items-end mb-12">
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-2 font-medium">Account</p>
                            <h1 className="text-5xl font-serif italic text-gray-800">
                                Wishlist {!loading && `(${items.length})`}
                            </h1>
                        </div>
                        <div className="flex gap-4">
                            <button
                                onClick={handleAddAllToBag}
                                disabled={addingAll || items.length === 0}
                                className="px-6 py-3 bg-[#7a6a5d] text-[10px] uppercase tracking-widest text-white hover:bg-[#6a5a4d] transition-colors disabled:opacity-50"
                            >
                                {addingAll ? "Adding..." : "Add All to Bag"}
                            </button>
                        </div>
                    </div>


                    {loading ? (
                        <div className="mb-16 p-12 text-center text-gray-400 italic font-serif">Loading your wishlist...</div>
                    ) : items.length === 0 ? (
                        <div className="mb-16 p-12 text-center text-gray-500 italic font-serif">
                            Your wishlist is empty. Browse the shop to add your favourite products!
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-8 mb-16">
                            {items.map((item) => (
                                <div key={item.id} className="group cursor-pointer">
                                    <div className="relative aspect-[4/5] overflow-hidden bg-white mb-4">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                        />
                                        {/* Delete button — inline, no separate component */}
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            disabled={deletingId === item.id}
                                            className="absolute top-4 right-4 w-8 h-8 bg-white/90 rounded-full flex items-center justify-center text-gray-500 hover:text-black hover:bg-white transition-all shadow-sm disabled:opacity-50"
                                            aria-label="Remove from wishlist"
                                        >
                                            <X size={16} />
                                        </button>
                                    </div>
                                    <div className="flex justify-between items-start mb-1">
                                        <h3 className="text-sm font-medium text-gray-800">{item.name}</h3>
                                        <p className="text-xs font-medium text-gray-800">{item.price}</p>
                                    </div>
                                    <p className="text-[10px] uppercase tracking-widest text-gray-400 font-medium">
                                        {item.category}
                                    </p>
                                    <button
                                        onClick={(e) => handleAddToBag(e, item)}
                                        disabled={addingToCartId === item.productId}
                                        className="mt-3 text-[10px] uppercase tracking-widest text-gray-800 font-medium border-b border-gray-800 pb-0.5 hover:text-[#7a6a5d] hover:border-[#7a6a5d] transition-colors disabled:opacity-50"
                                    >
                                        {addingToCartId === item.productId ? "Adding..." : "Add to Bag"}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}


                    <div className="bg-[#f2ede9]/30 p-12 flex flex-col sm:flex-row justify-between items-center gap-6">
                        <div>
                            <h3 className="text-xl font-serif text-gray-800 mb-2 font-medium">Looking for more?</h3>
                            <p className="text-xs text-gray-400">Explore our new arrivals and find your next favorite.</p>
                        </div>
                        <Link
                            href="/shop"
                            className="w-full sm:w-auto px-10 py-4 bg-white border border-gray-100 text-[10px] uppercase tracking-[0.2em] text-center text-gray-600 font-medium hover:bg-gray-50 transition-colors shadow-sm whitespace-nowrap block"
                        >
                            Browse Shop
                        </Link>
                    </div>

                </main>
            </div>
        </div>
    );
}
