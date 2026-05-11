"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { ChevronDown, Loader2 } from "lucide-react";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";
import Modal from "@/components/admin/Modal";

export default function EditProfileAddressPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    address: "",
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

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile");
      if (res.ok) {
        const data = await res.json();
        setForm({
          name: data.name || "",
          phone: data.phone || "",
          address: data.address || "",
        });
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          phone: form.phone,
          address: form.address,
        }),
      });

      if (res.ok) {
        setModal({
          isOpen: true,
          title: "Profile Updated",
          message: "Your primary address has been updated successfully.",
          type: "success",
          redirect: "/user/address",
        });
      } else {
        const data = await res.json();
        setModal({
          isOpen: true,
          title: "Update Failed",
          message: data.message || "An error occurred while updating your profile.",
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
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
        <Loader2 className="animate-spin text-[#7a6a5d]" size={40} />
      </div>
    );
  }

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
                <span className="text-gray-300">/</span>
                <span className="text-gray-600">Edit Primary</span>
              </div>
              <h1 className="text-5xl font-serif italic text-gray-800">
                Edit Primary Address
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
              Update your primary contact and address details below.
            </p>

            <form onSubmit={handleSave} className="space-y-10">
              <div className="border-b border-gray-100 pb-2">
                <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                  Full Name
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                  className="w-full text-xl text-gray-700 placeholder:text-gray-300 bg-transparent outline-none transition-all font-medium"
                />
              </div>

              <div className="border-b border-gray-100 pb-2">
                <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 000-0000"
                  className="w-full text-xl text-gray-700 placeholder:text-gray-300 bg-transparent outline-none font-medium"
                />
              </div>

              <div className="border-b border-gray-100 pb-2">
                <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3">
                  Full Address Line
                </label>
                <input
                  type="text"
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="e.g. Pokhara 12, Deep"
                  className="w-full text-xl text-gray-700 placeholder:text-gray-300 bg-transparent outline-none font-medium"
                />
                <p className="text-[10px] text-gray-300 mt-2 italic uppercase tracking-wider">
                  Separate city, area, etc. with commas for best display (e.g., Pokhara 12, Deep)
                </p>
              </div>

              <div className="flex gap-4 pt-8">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-12 py-4 bg-[#7a6a5d] text-sm uppercase tracking-widest text-white hover:bg-[#6a5a4d] transition-all shadow-sm font-bold disabled:opacity-50 flex items-center gap-2"
                >
                  {saving && <Loader2 size={12} className="animate-spin" />}
                  Update Primary Details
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
