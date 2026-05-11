"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Plus, Loader2, MapPin, Trash2, CheckCircle2 } from "lucide-react";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";
import Modal from "@/components/admin/Modal";

interface Address {
  id: number;
  title: string | null;
  street: string;
  city: string;
  state: string | null;
  country: string;
  zip: string | null;
  phone: string | null;
  isDefaultShipping: boolean;
  isDefaultBilling: boolean;
}

export default function AddressesPage() {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [userProfile, setUserProfile] = useState<{
    id: number;
    name: string | null;
    address: string | null;
  } | null>(null);
  const [modal, setModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    type: "confirm" | "success" | "error" | "info";
    onConfirm?: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    type: "info",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      await Promise.all([fetchAddresses(), fetchProfile()]);
    } catch (error) {
      console.error("Fetch data error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/user/profile");
      if (res.ok) {
        const data = await res.json();
        setUserProfile(data);
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    }
  };

  const fetchAddresses = async () => {
    try {
      const res = await fetch("/api/user/address");
      if (res.ok) {
        const data = await res.json();
        setAddresses(data);
      }
    } catch (error) {
      console.error("Fetch addresses error:", error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const res = await fetch(`/api/user/address?id=${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setAddresses(addresses.filter((a) => a.id !== id));
        setModal({
          isOpen: true,
          title: "Deleted",
          message: "Address has been removed successfully.",
          type: "success",
        });
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Error",
        message: "Failed to delete address.",
        type: "error",
      });
    }
  };

  const handleDeleteProfileAddress = async () => {
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: null }),
      });
      if (res.ok) {
        setUserProfile((prev) => (prev ? { ...prev, address: null } : null));
        setModal({
          isOpen: true,
          title: "Deleted",
          message: "Address has been removed successfully.",
          type: "success",
        });
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Error",
        message: "Failed to clear primary address.",
        type: "error",
      });
    }
  };

  const handleSetDefault = async (id: number, type: "shipping" | "billing") => {
    try {
      const res = await fetch("/api/user/address", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, setAsDefault: type }),
      });
      if (res.ok) {
        fetchAddresses();
        setModal({
          isOpen: true,
          title: "Updated",
          message: `Default ${type} address has been updated.`,
          type: "success",
        });
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Error",
        message: "Failed to update default address.",
        type: "error",
      });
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
              <p className="text-sm uppercase tracking-[0.2em] text-gray-400 mb-2 font-medium">
                Account
              </p>
              <h1 className="text-5xl font-serif italic text-gray-800">
                Addresses
              </h1>
            </div>
            <Link
              href="/user/address/add"
              className="px-8 py-3 bg-[#7a6a5d] text-sm uppercase tracking-widest text-white hover:bg-[#6a5a4d] transition-colors font-bold"
            >
              Add New Address
            </Link>
          </div>

          <p className="text-lg text-gray-500 mb-10">
            Manage your billing and shipping addresses for faster checkout.
          </p>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {userProfile?.address && (
              <div className="bg-white p-10 shadow-sm relative flex flex-col min-h-[320px] group border border-stone-100 transition-all">
                <div className="absolute top-6 right-8 flex flex-col gap-2 items-end">
                  <span className="bg-stone-50 text-xs uppercase tracking-widest text-stone-500 px-3 py-1 font-bold flex items-center gap-1 border border-stone-100">
                    <CheckCircle2 size={12} /> Primary Address
                  </span>
                </div>

                <h3 className="text-2xl font-serif text-gray-800 mb-8 italic">
                  Profile Address
                </h3>

                <div className="text-base text-gray-600 space-y-2 mb-auto leading-relaxed">
                  <p className="text-gray-900 font-medium">
                    {userProfile.name}
                  </p>
                  {(() => {
                    const lines = userProfile.address
                      .split(",")
                      .map((line) => line.trim())
                      .filter(
                        (line) =>
                          line.toLowerCase() !==
                            (userProfile.name || "").toLowerCase() &&
                          !userProfile.name
                            ?.toLowerCase()
                            .includes(line.toLowerCase()),
                      );
                    return (
                      <>
                        <p className="text-gray-700 font-medium">
                          {lines.slice(0, 2).join(", ")}
                        </p>
                        {lines.length > 2 && <p>{lines.slice(2).join(", ")}</p>}
                      </>
                    );
                  })()}
                </div>

                <div className="mt-10 pt-6 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex gap-6">
                    <Link
                      href="/user/address/edit/address"
                      className="text-sm uppercase tracking-widest text-[#7a6a5d] hover:underline transition-all font-bold"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={handleDeleteProfileAddress}
                      className="text-sm uppercase tracking-widest text-gray-400 hover:text-rose-300 transition-colors font-bold"
                    >
                      Delete
                    </button>
                  </div>
                  <p className="text-xs uppercase tracking-widest text-gray-300 italic">
                    Registration Source
                  </p>
                </div>
              </div>
            )}

            {addresses.map((addr) => (
              <div
                key={addr.id}
                className="bg-white p-10 shadow-sm relative flex flex-col min-h-[320px] group border border-transparent hover:border-gray-100 transition-all"
              >
                <div className="absolute top-6 right-8 flex flex-col gap-2 items-end">
                  {addr.isDefaultShipping && (
                    <span className="bg-[#f2ede9] text-xs uppercase tracking-widest text-gray-500 px-3 py-1 font-bold flex items-center gap-1 border border-stone-100">
                      <CheckCircle2 size={12} /> Default Shipping
                    </span>
                  )}
                  {addr.isDefaultBilling && (
                    <span className="bg-[#f2ede9] text-xs uppercase tracking-widest text-gray-500 px-3 py-1 font-bold flex items-center gap-1 border border-stone-100">
                      <CheckCircle2 size={12} /> Default Billing
                    </span>
                  )}
                </div>

                <h3 className="text-2xl font-serif text-gray-800 mb-8 italic">
                  {addr.title || "Address"}
                </h3>

                <div className="text-base text-gray-600 space-y-2 mb-auto leading-relaxed">
                  <p className="text-gray-900 font-medium">{addr.street}</p>
                  <p>
                    {addr.city}
                    {addr.state ? `, ${addr.state}` : ""}
                  </p>
                  <p>
                    {addr.country}
                    {addr.zip ? ` ${addr.zip}` : ""}
                  </p>
                  <p className="pt-2">{addr.phone}</p>
                </div>

                <div className="mt-10 pt-6 border-t border-gray-50 flex items-center justify-between">
                  <div className="flex gap-6">
                    <Link
                      href={`/user/address/edit/${addr.id}`}
                      className="text-sm uppercase tracking-widest text-gray-400 hover:text-gray-800 transition-colors flex items-center gap-2 font-bold"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(addr.id)}
                      className="text-sm uppercase tracking-widest text-gray-400 hover:text-rose-200 transition-colors flex items-center gap-2 font-bold"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="flex gap-4">
                    {!addr.isDefaultShipping && (
                      <button
                        onClick={() => handleSetDefault(addr.id, "shipping")}
                        className="text-sm uppercase tracking-widest text-[#7a6a5d] hover:text-[#5a4a3d] transition-colors font-bold"
                      >
                        Ship Here
                      </button>
                    )}
                    {!addr.isDefaultBilling && (
                      <button
                        onClick={() => handleSetDefault(addr.id, "billing")}
                        className="text-sm uppercase tracking-widest text-[#7a6a5d] hover:text-[#5a4a3d] transition-colors font-bold"
                      >
                        Bill Here
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}

            <Link
              href="/user/address/add"
              className="border-2 border-dashed border-gray-200 p-10 flex flex-col items-center justify-center text-center cursor-pointer hover:border-gray-400 hover:bg-gray-50/50 transition-all min-h-[320px] bg-white/30"
            >
              <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <Plus size={24} className="text-gray-400" />
              </div>
              <p className="text-xl font-serif text-gray-800 italic">
                Add New Address
              </p>
            </Link>
          </div>
        </main>
      </div>

      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        onConfirm={modal.onConfirm}
        title={modal.title}
        message={modal.message}
        type={modal.type}
      />
    </div>
  );
}
