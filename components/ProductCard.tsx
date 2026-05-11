"use client";

import { Heart } from "lucide-react";
import { useState } from "react";
import Link from "next/link";

interface ProductCardProps {
  id: number;
  name: string;
  price: number;
  image?: string;
  slug: string;
  initialLiked?: boolean;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  id,
  name,
  price,
  image,
  slug,
  initialLiked = false,
}) => {
  const [liked, setLiked] = useState(initialLiked);
  const [loading, setLoading] = useState(false);

  const handleLike = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (loading) return;

    setLoading(true);
    try {
      if (liked) {
        const res = await fetch("/api/wishlist", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: id }),
        });

        if (res.ok) {
          setLiked(false);
        } else if (res.status === 401) {
          window.location.href = "/account/login";
        }
      } else {
        const res = await fetch("/api/wishlist", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: id }),
        });

        const data = await res.json();

        if (res.ok || data.alreadyAdded) {
          setLiked(true);
        } else if (res.status === 401) {
          window.location.href = "/account/login";
        }
      }
    } catch (error) {
      console.error("Failed to update wishlist:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="group relative rounded-md overflow-hidden shadow-sm hover:shadow-lg transition text-center z-0">
      <button
        onClick={handleLike}
        disabled={loading}
        title={liked ? "In your wishlist" : "Add to wishlist"}
        className={`absolute top-2 right-2 p-2 rounded-full z-20 transition-colors disabled:opacity-60 ${liked
          ? "bg-rose-100 text-rose-300"
          : "bg-white text-gray-400 hover:text-rose-300"
          }`}
      >
        <Heart size={20} fill={liked ? "currentColor" : "none"} strokeWidth={2} />
      </button>
      <Link href={`shop/productdescription/${id}`}>
        <img
          src={image || "/assets/default.jpg"}
          alt={name}
          className="w-full h-72 object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
        />
      </Link>
      <div className="p-4 bg-white z-10 relative">
        <h3 className="text-lg font-medium mb-1">{name}</h3>
        <p className="font-semibold">Rs {price.toFixed(2)}</p>
      </div>
    </div>
  );
};
