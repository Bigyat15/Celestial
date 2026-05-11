"use client";

import { ProductCard } from "@/components/ProductCard";
import React, { useEffect, useState } from "react";

interface Category {
  category_name: string;
}

interface Product {
  id: number;
  name: string;
  price: string;
  image_url?: string;
  slug: string;
  categories?: Category | null;
  skin_tone: string[];
  skin_type: string[];
}

const SKIN_TONES = ["Fair", "Light", "Medium", "Tan", "Deep"];
const SKIN_TYPES = ["Dry", "Oily", "Combination", "Sensitive", "Normal"];

const ShopPage = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState<
    "all" | "skincare" | "makeup"
  >("all");
  const [userTone, setUserTone] = useState<string | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [showRecommender, setShowRecommender] = useState(false);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/products");
        const data = await res.json();
        setProducts(data);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter((product) => {
    // Category filter
    if (
      activeCategory !== "all" &&
      product.categories?.category_name.toLowerCase() !== activeCategory
    ) {
      return false;
    }

    // Recommendation filter
    if (userTone && !(product.skin_tone || []).includes(userTone)) return false;
    if (userType && !(product.skin_type || []).includes(userType)) return false;

    return true;
  });

  return (
    <div className="max-w-8xl mx-auto mb-2 px-6 md:px-10 py-1 text-gray-600 ">
      <div className="mb-10 mt-20">
        <h1 className="text-4xl md:text-7xl font-light text-center">
          The Collection
        </h1>
        <p className="mt-4 text-center text-base md:text-lg max-w-2xl mx-auto px-4">
          Celestial Beauty brings together skincare and makeup essentials
          inspired by effortless glow, balance, and everyday radiance.
        </p>
      </div>

      <div className="flex gap-6 text-xl md:text-2xl text-gray-400 font-light overflow-x-auto whitespace-nowrap scrollbar-hide pb-4 px-2 no-scrollbar">
        <button
          onClick={() => setActiveCategory("all")}
          className={`hover:text-black hover:underline cursor-pointer flex-shrink-0 ${activeCategory === "all" && "text-black underline"
            }`}
        >
          All
        </button>

        <button
          onClick={() => setActiveCategory("skincare")}
          className={`hover:text-black hover:underline cursor-pointer flex-shrink-0 ${activeCategory === "skincare" && "text-black underline"
            }`}
        >
          Skin Care
        </button>

        <button
          onClick={() => setActiveCategory("makeup")}
          className={`hover:text-black hover:underline cursor-pointer flex-shrink-0 ${activeCategory === "makeup" && "text-black underline"
            }`}
        >
          Makeup
        </button>

        <button
          onClick={() => setShowRecommender(!showRecommender)}
          className={`md:ml-auto text-lg flex items-center gap-2 px-4 py-1.5 transition-all hover:text-black hover:underline cursor-pointer flex-shrink-0 ${showRecommender ? "text-black underline" : "text-gray-400"
            }`}
        >
          <span className="text-xl md:text-2xl font-medium">
            ✨ Skin Care & Makeup Recommender
          </span>
        </button>
      </div>

      {showRecommender && (
        <div className="mt-8 p-8 bg-gray-50 rounded-3xl border border-gray-100 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-light text-black">
                Personalized for You
              </h2>
              <p className="text-gray-500 mt-1">
                Select your characteristics for tailored recommendations.
              </p>
            </div>
            {(userTone || userType) && (
              <button
                onClick={() => {
                  setUserTone(null);
                  setUserType(null);
                }}
                className="text-sm text-gray-400 hover:text-black underline flex items-center gap-1"
              >
                Clear Preferences
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            {(activeCategory === "all" || activeCategory === "skincare") && (
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Your Skin Type
                </h3>
                <div className="flex flex-wrap gap-3">
                  {SKIN_TYPES.map((type) => (
                    <button
                      key={type}
                      onClick={() =>
                        setUserType(userType === type ? null : type)
                      }
                      className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${userType === type
                        ? "bg-black text-white shadow-xl scale-105"
                        : "bg-white text-gray-600 border border-gray-100 hover:border-gray-400"
                        }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(activeCategory === "all" || activeCategory === "makeup") && (
              <div>
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Your Skin Tone
                </h3>
                <div className="flex flex-wrap gap-3">
                  {SKIN_TONES.map((tone) => (
                    <button
                      key={tone}
                      onClick={() =>
                        setUserTone(userTone === tone ? null : tone)
                      }
                      className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${userTone === tone
                        ? "bg-black text-white shadow-xl scale-105"
                        : "bg-white text-gray-600 border border-gray-100 hover:border-gray-400"
                        }`}
                    >
                      {tone}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <hr className="text-gray-300 mb-10 mt-3" />

      {/* Products */}
      {loading ? (
        <p className="text-center text-xl mt-10">Loading products...</p>
      ) : filteredProducts.length === 0 ? (
        <p className="text-center text-xl mt-10">No products found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              id={product.id}
              name={product.name}
              price={parseFloat(product.price)}
              image={product.image_url || "/assets/default.jpg"}
              slug={product.slug}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default ShopPage;
