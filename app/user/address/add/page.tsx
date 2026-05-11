"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, Loader2 } from "lucide-react";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";
import Modal from "@/components/admin/Modal";

export default function AddAddressPage() {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    title: "My Address",
    phone: "",
    country: "Nepal",
    street: "",
    street2: "",
    city: "",
    state: "",
    zip: "",
  });

  const [modal, setModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "confirm" | "success" | "error" | "info";
    redirect?: string;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/user/address", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: form.title || "My Address",
          street: form.street,
          city: form.city,
          state: form.state,
          country: "Nepal",
          zip: form.zip,
          phone: form.phone || "N/A",
        }),
      });

      if (res.ok) {
        setModal({
          isOpen: true,
          title: "Address Saved",
          message:
            "Your new address has been added to your profile successfully.",
          type: "success",
          redirect: "/user/address",
        });
      } else {
        const data = await res.json();
        setModal({
          isOpen: true,
          title: "Failed to Save",
          message:
            data.message || "An error occurred while saving your address.",
          type: "error",
        });
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Server Error",
        message: "A server error occurred. Please try again later.",
        type: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fafaf9] px-6 py-12 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
        <UserDashboardNav />

        <main className="flex-grow">
          <div className="flex justify-between items-end mb-12">
            <div>
              <div className="flex items-center gap-2 text-sm uppercase tracking-[0.2em] text-gray-400 mb-2 font-medium">
                <span>Account</span>
                <span className="text-gray-300">/</span>
                <Link href="/user/address" className="hover:text-gray-600">
                  Addresses
                </Link>
              </div>
              <h1 className="text-5xl font-serif italic text-gray-800">
                Add New Address
              </h1>
            </div>
            <Link
              href="/user/address"
              className="px-8 py-3 bg-white border border-gray-100 text-sm uppercase tracking-widest text-gray-500 hover:bg-gray-50 transition-colors shadow-sm"
            >
              Back to Addresses
            </Link>
          </div>

          <div className="bg-white p-12 shadow-sm">
            <p className="text-sm text-gray-400 mb-12">
              Please enter your address details below.
            </p>

            <form onSubmit={handleSave} className="space-y-8">
              <div className="space-y-3">
                <label className="block text-sm uppercase tracking-widest text-gray-600 font-bold">
                  Address
                </label>
                <input
                  type="text"
                  required
                  value={form.street}
                  onChange={(e) => setForm({ ...form, street: e.target.value })}
                  placeholder="e.g. Pokhara 12, Deep"
                  className="w-full px-5 py-4 text-xl text-gray-600 placeholder:text-gray-300 bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-500 transition-colors font-medium"
                />
              </div>

              <div className="space-y-3 relative">
                <label className="block text-sm uppercase tracking-widest text-gray-600 font-bold">
                  Country
                </label>
                <div className="w-full px-5 py-4 bg-gray-50 border border-gray-300 rounded-lg text-xl text-gray-600 font-medium cursor-default">
                  Nepal
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <div className="space-y-3">
                  <label className="block text-sm uppercase tracking-widest text-gray-600 font-bold">
                    State / Province
                  </label>
                  <input
                    type="text"
                    required
                    value={form.state}
                    onChange={(e) =>
                      setForm({ ...form, state: e.target.value })
                    }
                    placeholder="State"
                    className="w-full px-5 py-4 text-xl text-gray-600 placeholder:text-gray-300 bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-500 transition-colors font-medium"
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-sm uppercase tracking-widest text-gray-600 font-bold">
                    City
                  </label>
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="e.g. Kathmandu"
                    className="w-full px-5 py-4 text-xl text-gray-600 placeholder:text-gray-300 bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-500 transition-colors font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                <div className="space-y-3">
                  <label className="block text-sm uppercase tracking-widest text-gray-600 font-bold">
                    Apartment / House No (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.street2}
                    onChange={(e) =>
                      setForm({ ...form, street2: e.target.value })
                    }
                    placeholder="Apartment, suite, unit, etc."
                    className="w-full px-5 py-4 text-xl text-gray-600 placeholder:text-gray-300 bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-500 transition-colors font-medium"
                  />
                </div>
                <div className="space-y-3">
                  <label className="block text-sm uppercase tracking-widest text-gray-600 font-bold">
                    Zip / Postal Code (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.zip}
                    onChange={(e) => setForm({ ...form, zip: e.target.value })}
                    placeholder="e.g. 44600"
                    className="w-full px-5 py-4 text-xl text-gray-600 placeholder:text-gray-300 bg-white border border-gray-300 rounded-lg outline-none focus:border-gray-500 transition-colors font-medium"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-8">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-12 py-4 bg-[#7a6a5d] text-sm uppercase tracking-widest text-white hover:bg-[#6a5a4d] transition-all shadow-sm font-bold disabled:opacity-50 flex items-center gap-2"
                >
                  {loading && <Loader2 size={12} className="animate-spin" />}
                  Save Address
                </button>
                <Link
                  href="/user/address"
                  className="px-12 py-4 border border-gray-100 bg-white text-sm uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-colors shadow-sm font-medium"
                >
                  Cancel
                </Link>
              </div>
            </form>
          </div>
        </main>
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={() => {
          setModal({ ...modal, isOpen: false });
          if (modal.redirect) window.location.href = modal.redirect;
        }}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
    </div>
  );
}
