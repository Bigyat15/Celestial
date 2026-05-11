"use client";

import React, { useEffect, useState } from "react";
import CartItem from "../../components/CartItem";

interface Product {
  id: number;
  name: string;
  image_url: string;
  price: string;
  stock: number;
}

interface CartItemType {
  id: number;
  quantity: number;
  product: Product;
}

const CartPage = () => {
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCart = async () => {
    try {
      const res = await fetch("/api/cart", {
        cache: "no-store",
        credentials: "include",
      });

      if (res.status === 401) {
        window.location.href = "/account/login";
        return;
      }

      if (!res.ok) {
        console.error("Failed to load cart:", res.statusText);
        setLoading(false);
        return;
      }

      const data = await res.json();
      setCart(data?.cart_items || []);
    } catch (error) {
      console.error("Cart Loading Error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  const handleQuantityChange = async (
    cartItemId: number,
    newQuantity: number,
  ) => {
    if (newQuantity === 0) {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));

      await fetch("/api/cart/update", {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItemId,
          quantity: 0,
        }),
      });

      await loadCart();
    }

    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, quantity: newQuantity } : item,
      ),
    );

    await fetch("/api/cart/update", {
      method: "PUT",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cartItemId,
        quantity: newQuantity,
      }),
    });
    await loadCart();
    window.dispatchEvent(new Event("cart-updated"));
  };

  const handleRemove = async (cartItemId: number) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));

    await fetch("/api/cart/remove", {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        cartItemId,
      }),
    });
  };

  const subtotal = cart.reduce((sum, item) => {
    if (!item.product || !item.product.price) return sum;

    const numericPrice = parseFloat(item.product.price.replace(/[^\d.]/g, ""));
    return sum + (isNaN(numericPrice) ? 0 : numericPrice) * item.quantity;
  }, 0);

  const tax = subtotal * 0.13;
  const total = subtotal + tax;

  if (loading) {
    return <p className="p-10 text-center text-xl">Loading…</p>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 text-gray-600">
      <h1 className="text-4xl text-center md:text-5xl text-stone-600 mb-10">Shopping Cart</h1>
      <div className="flex flex-col sm:flex-row justify-between items-center gap-6 mb-8 border-b border-gray-100 pb-8 text-center sm:text-left">
        <p className="text-stone-600 font-medium uppercase tracking-widest text-lg">
          {cart.length} {cart.length === 1 ? 'Item' : 'Items'} in your collection
        </p>

        <button
          onClick={() => (window.location.href = "/shop")}
          className="text-stone-500 hover:text-stone-800 text-lg font-medium underline underline-offset-8 transition-all"
        >
          Continue Shopping
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-24 bg-gray-50/50 rounded-3xl border border-dashed border-gray-200">
          <p className="text-gray-400 text-lg font-light">Your sanctuary is currently empty.</p>
          <button
            onClick={() => window.location.href = '/shop'}
            className="mt-6 px-8 py-3 bg-stone-800 text-white rounded-full text-sm font-bold uppercase tracking-widest hover:bg-stone-700 transition-all shadow-lg shadow-stone-200"
          >
            Explore Shop
          </button>
        </div>
      ) : (
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          <div className="flex-1 w-full bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="divide-y divide-gray-100">
              {cart.map((item) => (
                item.product && (
                  <CartItem
                    key={item.id}
                    cartItemId={item.id}
                    name={item.product.name}
                    image={item.product.image_url || "/assets/default.jpg"}
                    price={item.product.price}
                    stock={item.product.stock}
                    quantity={item.quantity}
                    onQuantityChange={handleQuantityChange}
                    onRemove={handleRemove}
                  />
                )
              ))}
            </div>
          </div>

          <div className="w-full lg:w-[400px] lg:sticky lg:top-24">
            <div className="bg-stone-50 p-8 rounded-3xl border border-stone-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-stone-100/50 rounded-full blur-3xl -mr-16 -mt-16" />

              <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-stone-400 mb-8 border-b border-stone-200 pb-4">
                Order Summary
              </h2>

              <div className="space-y-5 mb-10">
                <div className="flex justify-between text-base">
                  <span className="text-stone-500">Subtotal</span>
                  <span className="font-medium text-stone-800 tracking-tight">Rs {subtotal.toLocaleString()}</span>
                </div>

                <div className="flex justify-between text-base">
                  <span className="text-stone-500">Estimated Tax (13%)</span>
                  <span className="font-medium text-stone-800 tracking-tight">Rs {tax.toLocaleString()}</span>
                </div>

                <div className="flex justify-between text-base">
                  <span className="text-stone-500">Shipping</span>
                  <span className="text-stone-400">Calculated at next step</span>
                </div>
              </div>

              <div className="pt-8 border-t border-stone-200 mb-10">
                <div className="flex justify-between items-end">
                  <span className="text-stone-400 text-xs font-bold uppercase tracking-[0.1em]">Estimated Total</span>
                  <span className="text-4xl font-light text-stone-900 tracking-tighter">
                    Rs {total.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                onClick={() => (window.location.href = "/checkout")}
                className="w-full bg-stone-600 text-white py-6 rounded-2xl font-bold uppercase tracking-[0.2em] text-xs hover:bg-stone-700 transition-all shadow-xl shadow-stone-200 active:scale-[0.98] group flex items-center justify-center gap-3"
              >
                Proceed to Checkout
                <div className="w-2 h-2 rounded-full bg-stone-400 group-hover:bg-white transition-colors" />
              </button>

              <p className="mt-6 text-center text-[10px] text-stone-400 font-medium uppercase tracking-widest">
                Complimentary shipping on orders over Rs 5,000
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
