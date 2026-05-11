"use client";

import React, { useEffect, useState } from "react";
import { ChevronRight, CreditCard, Lock, CheckCircle2 } from "lucide-react";
import ShippingDetails from "./ShippingDetails";
import Link from "next/link";

interface CartItemType {
  id: number;
  quantity: number;
  product: {
    id: number;
    name: string;
    image_url: string;
    price: number;
  };
}

export default function CheckoutPage() {
  const [isPlaced, setIsPlaced] = useState(false);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [user, setUser] = useState<any>(null);
  const [cart, setCart] = useState<CartItemType[]>([]);
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const [savedAddress, setSavedAddress] = useState<string | null>(null);

  const [useNewAddress, setUseNewAddress] = useState(false);
  const [saveAddress, setSaveAddress] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    address: "",
    apartment: "",
    city: "",
    state: "",
    zipCode: "",
    phone: "",
    paymentMethod: "",
  });

  useEffect(() => {
    const loadPageData = async () => {
      try {
        const urlParams = new URLSearchParams(window.location.search);
        const buyNowProductId = urlParams.get("productId");
        const buyNowQuantity = parseInt(urlParams.get("quantity") || "1");

        if (buyNowProductId) {
          const pRes = await fetch(`/api/products/${buyNowProductId}`);
          const pData = await pRes.json();
          if (pRes.ok) {
            setCart([
              {
                id: Date.now(),
                quantity: buyNowQuantity,
                product: {
                  id: pData.id,
                  name: pData.name,
                  image_url: pData.image_url || "",
                  price: parseFloat(pData.price),
                },
              },
            ]);
          }
        } else {
          const res = await fetch("/api/cart", { credentials: "include" });
          const data = await res.json();
          setCart(data?.cart_items || []);
        }

        const userRes = await fetch("/api/cart", { credentials: "include" });
        const userData = await userRes.json();

        if (userData?.user) {
          const u = userData.user;
          setUser(u);

          setFormData((prev) => ({
            ...prev,
            email: u.email || "",
            firstName: u.name?.split(" ")[0] || "",
            lastName: u.name?.split(" ").slice(1).join(" ") || "",
            phone: u.phone || "",
          }));

          if (u.address) {
            setSavedAddress(u.address);
          } else {
            setUseNewAddress(true);
          }
        } else {
          setUseNewAddress(true);
        }
      } catch (error) {
        console.error("Failed to load checkout data:", error);
      } finally {
        setLoading(false);
      }
    };

    loadPageData();

    // Handle eSewa success redirect
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("orderStatus") === "success") {
      setIsPlaced(true);
      setOrderId(parseInt(urlParams.get("orderId") || "0"));
      window.dispatchEvent(new Event("cart-updated"));
    }
    if (urlParams.get("status") === "failed") {
      setError("Payment failed. Please try again.");
    }
  }, []);

  const handleChange = (e: any) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handlePlaceOrder = async () => {
    setError("");

    if (!formData.paymentMethod) {
      setError("Please select a payment method.");
      return;
    }

    let shippingAddress = "";

    if (!useNewAddress && savedAddress) {
      shippingAddress = savedAddress;
    } else {
      if (
        !formData.firstName ||
        !formData.address ||
        !formData.city ||
        !formData.phone
      ) {
        setError(
          "Please fill in the required fields: First Name, Address, City, and Phone.",
        );
        return;
      }

      // Phone validation: strictly 10 digits
      const phoneRegex = /^[0-9]{10}$/;
      if (!phoneRegex.test(formData.phone)) {
        setError("Please enter a valid 10-digit phone number.");
        return;
      }
      const parts = [
        `${formData.firstName} ${formData.lastName}`.trim(),
        formData.address,
        formData.apartment,
        `${formData.city}, ${formData.state} ${formData.zipCode}`.trim(),
        formData.phone,
      ].filter(Boolean);
      shippingAddress = parts.join(", ");
    }

    const urlParams = new URLSearchParams(window.location.search);
    const buyNowProductId = urlParams.get("productId");
    const buyNowQuantity = parseInt(urlParams.get("quantity") || "1");

    setPlacing(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shippingAddress,
          paymentMethod: formData.paymentMethod,
          saveAddress: useNewAddress && saveAddress,
          productId: buyNowProductId ? parseInt(buyNowProductId) : undefined,
          quantity: buyNowProductId ? buyNowQuantity : undefined,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        if (formData.paymentMethod === "esewa") {
          // Initiate eSewa payment
          const esewaRes = await fetch("/api/payment/esewa/initiate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: data.orderId }),
          });
          const esewaData = await esewaRes.json();

          if (esewaRes.ok) {
            const form = document.createElement("form");
            form.setAttribute("method", "POST");
            form.setAttribute("action", esewaData.gatewayUrl);

            for (const key in esewaData.formData) {
              const hiddenField = document.createElement("input");
              hiddenField.setAttribute("type", "hidden");
              hiddenField.setAttribute("name", key);
              hiddenField.setAttribute("value", esewaData.formData[key]);
              form.appendChild(hiddenField);
            }

            document.body.appendChild(form);
            form.submit();
            return;
          } else {
            setError(esewaData.error || "Failed to initiate eSewa payment.");
            setPlacing(false);
            return;
          }
        }

        setOrderId(data.orderId);
        setIsPlaced(true);
        window.scrollTo({ top: 0, behavior: "smooth" });

        window.dispatchEvent(new Event("cart-updated"));
      } else {
        setError(data.message || "Failed to place order. Please try again.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
    } finally {
      if (formData.paymentMethod !== "esewa") {
        setPlacing(false);
      }
    }
  };

  const subtotal = cart.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0,
  );
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const shippingData =
    !useNewAddress && savedAddress
      ? {
          firstName: user?.name?.split(" ")[0] || "",
          lastName: user?.name?.split(" ").slice(1).join(" ") || "",
          address: savedAddress,
          city: "",
          state: "",
          zipCode: "",
          phone: user?.phone || "",
        }
      : formData;

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 font-sans text-stone-800 bg-white">
      <div className="flex flex-col lg:flex-row gap-16">
        <div className="flex-1">
          {isPlaced ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="flex items-center space-x-4 mb-8">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h1 className="text-4xl font-serif font-light text-stone-900">
                    Thank you!
                  </h1>
                  <p className="text-stone-500">
                    Your order has been placed successfully.
                  </p>
                </div>
              </div>

              <ShippingDetails
                data={shippingData}
                orderId={orderId ? `CB-${orderId}` : "CB-00000"}
              />

              <div className="mt-8 flex justify-between items-center bg-stone-50 p-6 rounded-2xl border border-stone-100">
                <p className="text-sm text-stone-500 italic">
                  A confirmation email has been sent to{" "}
                  {user?.email || formData.email || "your address"}.
                </p>
                <button
                  onClick={() => (window.location.href = "/shop")}
                  className="px-8 py-3 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-stone-700 transition shadow-lg"
                >
                  Continue Shopping
                </button>
              </div>
            </div>
          ) : (
            <>
              <nav className="flex items-center space-x-2 text-xs uppercase tracking-[0.2em] text-stone-400 mb-10 overflow-x-auto whitespace-nowrap pb-2 scrollbar-hide">
                <span>Cart</span> <ChevronRight size={12} />
                <span className="text-stone-800 font-bold underline underline-offset-8">
                  Information
                </span>{" "}
              </nav>

              <h1 className="text-4xl md:text-5xl font-serif mb-3 font-light tracking-tight text-stone-900 line-height-tight">
                Checkout
              </h1>
              <p className="text-stone-500 mb-12 text-base font-medium">
                Please enter your details below to complete your order.
              </p>

              <div className="mb-12 pb-12 border-b border-stone-100">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 mb-6">
                  <h2 className="text-2xl font-serif tracking-tight">
                    Contact Information
                  </h2>
                  {!user && (
                    <p className="text-sm text-stone-500">
                      Already have an account?{" "}
                      <Link
                        href="/account/login"
                        className="underline text-stone-800 font-bold ml-1 hover:text-stone-600 transition-colors"
                      >
                        Log in
                      </Link>
                    </p>
                  )}
                </div>

                {user ? (
                  <div className="flex flex-col gap-2 p-5 bg-stone-50 rounded-2xl border border-stone-100 shadow-sm">
                    <div className="flex justify-between items-center">
                      <p className="text-base font-bold text-stone-900">
                        {user.name}
                      </p>
                      <Link
                        href="/account/login"
                        className="text-xs uppercase tracking-widest font-black text-stone-400 hover:text-stone-600 transition-all underline underline-offset-4"
                      >
                        Sign Out
                      </Link>
                    </div>
                    <p className="text-base text-stone-500 font-medium">
                      {user.email}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <input
                      name="email"
                      placeholder="Email Address"
                      value={formData.email}
                      onChange={handleChange}
                      className="w-full p-4 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400 transition shadow-sm"
                    />
                  </div>
                )}
              </div>

              <div className="mb-10">
                <h2 className="text-lg font-serif mb-4">Shipping Address</h2>

                {savedAddress && (
                  <div className="mb-4 space-y-3">
                    <div
                      onClick={() => setUseNewAddress(false)}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        !useNewAddress
                          ? "border-stone-800 bg-stone-50"
                          : "border-stone-200 hover:border-stone-400"
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          readOnly
                          checked={!useNewAddress}
                          className="mt-1"
                        />
                        <div>
                          <p className="text-xs uppercase tracking-widest text-stone-500 mb-1 font-medium">
                            Saved Address
                          </p>
                          <p className="text-sm text-stone-800">
                            {savedAddress}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div
                      onClick={() => setUseNewAddress(true)}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        useNewAddress
                          ? "border-stone-800 bg-stone-50"
                          : "border-stone-200 hover:border-stone-400"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <input
                          type="radio"
                          readOnly
                          checked={useNewAddress}
                          className="mt-1"
                        />
                        <p className="text-sm text-stone-800">
                          Use a different address
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {useNewAddress && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="firstName"
                        placeholder="First Name *"
                        value={formData.firstName}
                        onChange={handleChange}
                        className="p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <input
                        name="lastName"
                        placeholder="Last Name"
                        value={formData.lastName}
                        onChange={handleChange}
                        className="p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                    </div>
                    <input
                      name="address"
                      placeholder="Address *"
                      value={formData.address}
                      onChange={handleChange}
                      className="w-full p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                    />
                    <input
                      name="apartment"
                      placeholder="Apartment, suite, etc. (optional)"
                      value={formData.apartment}
                      onChange={handleChange}
                      className="w-full p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                    />
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        name="city"
                        placeholder="City *"
                        value={formData.city}
                        onChange={handleChange}
                        className="p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <select
                        name="country"
                        disabled
                        className="p-3 border border-stone-200 rounded bg-stone-50 appearance-none"
                      >
                        <option>Nepal</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <select
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        className="p-3 border border-stone-200 rounded bg-white"
                      >
                        <option value="">State</option>
                        <option value="Koshi">Koshi</option>
                        <option value="Madhesh">Madhesh</option>
                        <option value="Bagmati">Bagmati</option>
                        <option value="Gandaki">Gandaki</option>
                        <option value="Lumbini">Lumbini</option>
                        <option value="Karnali">Karnali</option>
                        <option value="Sudurpashchim">Sudurpashchim</option>
                      </select>
                      <input
                        name="zipCode"
                        placeholder="ZIP Code"
                        value={formData.zipCode}
                        onChange={handleChange}
                        className="p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                    </div>
                    <input
                      name="phone"
                      type="tel"
                      maxLength={10}
                      placeholder="Phone (10 digits) *"
                      value={formData.phone}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        if (val.length <= 10) {
                          setFormData({ ...formData, phone: val });
                        }
                      }}
                      className="w-full p-3 border border-stone-200 rounded focus:outline-none focus:ring-1 focus:ring-stone-400"
                    />

                    {user && (
                      <label className="flex items-center gap-2 text-xs text-stone-500 cursor-pointer mt-1">
                        <input
                          type="checkbox"
                          checked={saveAddress}
                          onChange={(e) => setSaveAddress(e.target.checked)}
                          className="rounded border-stone-300"
                        />
                        Save this address to my account
                      </label>
                    )}
                  </div>
                )}
              </div>

              <div className="mb-10">
                <h2 className="text-lg font-serif mb-4">Payment</h2>
                <div className="border border-stone-200 rounded overflow-hidden space-y-0">
                  <div className="p-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        id="esewa"
                        name="paymentMethod"
                        checked={formData.paymentMethod === "esewa"}
                        onClick={() =>
                          setFormData({
                            ...formData,
                            paymentMethod:
                              formData.paymentMethod === "esewa" ? "" : "esewa",
                          })
                        }
                        onChange={() => {}}
                      />
                      <label
                        htmlFor="esewa"
                        className="text-sm font-medium cursor-pointer"
                      >
                        eSewa Mobile Wallet
                      </label>
                    </div>
                    <div className="flex space-x-1 opacity-80">
                      <img
                        src="https://esewa.com.np/common/images/esewa_logo.png"
                        alt="eSewa"
                        className="h-6"
                      />
                    </div>
                  </div>
                  {formData.paymentMethod === "esewa" && (
                    <div className="p-6 bg-white space-y-3 border-b border-stone-200 animate-in fade-in duration-300">
                      <div className="flex flex-col items-center justify-center text-center space-y-3 py-4">
                        <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600">
                          <CheckCircle2 size={24} />
                        </div>
                        <div>
                          <p className="text-sm text-stone-800 font-medium">
                            Redirect to eSewa
                          </p>
                          <p className="text-xs text-stone-500 max-w-[240px] mt-1">
                            After clicking "Place Order", you will be redirected
                            to eSewa to complete your purchase securely.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="p-4 border-b border-stone-200 bg-stone-50 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <input
                        type="radio"
                        id="card"
                        name="paymentMethod"
                        checked={formData.paymentMethod === "card"}
                        onClick={() =>
                          setFormData({
                            ...formData,
                            paymentMethod:
                              formData.paymentMethod === "card" ? "" : "card",
                          })
                        }
                        onChange={() => {}}
                      />
                      <label
                        htmlFor="card"
                        className="text-sm font-medium cursor-pointer"
                      >
                        Credit Card
                      </label>
                    </div>
                    <div className="flex space-x-1 opacity-60 text-stone-600">
                      <CreditCard size={18} />
                    </div>
                  </div>
                  {formData.paymentMethod === "card" && (
                    <div className="p-4 bg-white space-y-3 border-b border-stone-200 animate-in fade-in duration-300">
                      <input
                        placeholder="Card number"
                        className="w-full p-3 border border-stone-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <input
                        placeholder="Name on card"
                        className="w-full p-3 border border-stone-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input
                          placeholder="Expiration date (MM / YY)"
                          className="p-3 border border-stone-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                        />
                        <input
                          placeholder="Security code"
                          className="p-3 border border-stone-200 rounded text-sm focus:outline-none focus:ring-1 focus:ring-stone-400"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {error && (
                <div className="mb-4 p-4 bg-red-50 text-red-600 rounded text-sm border border-red-200">
                  {error}
                </div>
              )}

              <button
                onClick={handlePlaceOrder}
                disabled={placing || cart.length === 0}
                className="w-full py-4 bg-stone-500 text-white font-bold tracking-widest uppercase hover:bg-stone-600 transition rounded text-xs shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock size={14} />
                {placing ? "Placing Order..." : "Place Order"}
              </button>
            </>
          )}
        </div>

        <div className="w-full lg:w-[400px] h-fit">
          <div className="bg-stone-50 p-8 rounded-lg border border-stone-100">
            <h2 className="text-xl font-serif mb-8 font-light">
              Order Summary
            </h2>

            <div className="space-y-6 mb-8">
              {cart.length > 0 ? (
                cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-4 items-center text-stone-600"
                  >
                    <div className="relative w-16 h-16 bg-white rounded border border-stone-200 flex-shrink-0 flex items-center justify-center p-1">
                      <img
                        src={item.product.image_url || "/assets/default.jpg"}
                        alt={item.product.name}
                        className="max-h-full max-w-full object-contain"
                      />
                      <span className="absolute -top-2 -right-2 w-5 h-5 bg-stone-500 text-white text-[10px] rounded-full flex items-center justify-center font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-medium truncate text-stone-900">
                        {item.product.name}
                      </h3>
                      <p className="text-[10px] text-stone-400">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-xs font-semibold whitespace-nowrap text-stone-900">
                      Rs {item.product.price.toLocaleString()}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-stone-400 text-sm italic">
                  No products in summary.
                </p>
              )}
            </div>

            <div className="space-y-3 text-xs text-stone-500 border-t border-stone-200 pt-6">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-stone-900 font-medium">
                  Rs {subtotal.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span>Estimated Tax</span>
                <span className="text-stone-900 font-medium">
                  Rs {tax.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-lg text-stone-900 border-t border-stone-200 pt-6">
                <span className="font-serif">Total</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-[10px] font-sans text-stone-400">
                    NPR
                  </span>
                  <span className="font-bold text-2xl font-serif">
                    Rs {total.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            {isPlaced && (
              <div className="mt-8 text-center">
                <p className="text-[10px] text-stone-400 uppercase tracking-widest font-bold">
                  Thank you for choosing Celestial Beauty
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
