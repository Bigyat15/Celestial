import React from "react";
import { Home, SlidersHorizontal, MapPin, Lock } from "lucide-react";
import Link from "next/link";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";
import SignOutButton from "@/components/user-dashboard/SignOutButton";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    redirect("/account/login");
  }

  const session = await prisma.session.findUnique({
    where: { token: sessionToken },
    include: { user: true },
  });

  if (!session || !session.user) {
    redirect("/account/login");
  }

  const user = session.user;

  const firstName = user.name?.split(" ")[0] || "User";
  const lastName = user.name?.split(" ").slice(1).join(" ") || "";

  const memberSince = new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(new Date(user.created_at));
  const lastUpdate = new Intl.DateTimeFormat("en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(user.updated_at));
  const dobString = user.dob
    ? new Intl.DateTimeFormat("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(user.dob))
    : "N/A";

  const addressStr = user.address || "";
  const addressLines = addressStr
    ? addressStr.split(",").map((s) => s.trim())
    : [];
  const filteredAddressLines = addressLines.filter(line => 
    line.toLowerCase() !== (user.name || "").toLowerCase() && 
    line.toLowerCase() !== (firstName || "").toLowerCase()
  );
  const hasAddress = filteredAddressLines.length > 0;

  return (
    <div className="min-h-screen bg-[#fafaf9] px-4 py-8 md:px-12 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row gap-8 lg:gap-12">
        <UserDashboardNav />

        <main className="flex-grow">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
            <div>
              <div className="flex items-center gap-2 text-gray-400 text-sm uppercase tracking-widest mb-2 md:mb-4">
                <Home size={14} />
                <span>My Account</span>
              </div>
              <h1 className="text-3xl md:text-4xl font-serif text-gray-800 italic">
                Welcome, {firstName}
              </h1>
            </div>
            <SignOutButton />

          </div>

          <div className="space-y-6">

            <section className="bg-white p-6 md:p-10 shadow-sm">
              <div className="flex justify-between items-start mb-10">
                <h2 className="text-xl font-serif text-gray-800">
                  Personal Information
                </h2>
                <Link
                  href="/user/settings"
                  className="text-xs uppercase tracking-widest underline underline-offset-4 text-gray-500 hover:text-gray-800"
                >
                  Edit Details
                </Link>
              </div>

              <div className="flex items-center gap-6 mb-12">
                <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow-xl bg-gray-50 flex items-center justify-center">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt="User profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-3xl font-serif italic text-[#7a6a5d]/30">
                      {firstName.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-2xl font-serif text-gray-800 mb-1">
                    {firstName}
                  </h3>
                  <p className="text-sm text-gray-400 mb-2">
                    Member since {memberSince}
                  </p>
                  <span className="bg-gray-100 text-xs uppercase tracking-widest px-3 py-1 text-gray-500">
                    {user.role || "Customer"}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-8">
                {[
                  { label: "First Name", value: firstName },
                  { label: "Last Name", value: lastName || "N/A" },
                  { label: "Email Address", value: user.email },
                  { label: "Phone Number", value: user.phone || "N/A" },
                  { label: "Date of Birth", value: dobString },
                  {
                    label: "Address",
                    value: hasAddress
                      ? filteredAddressLines.slice(0, 2).join(", ")
                      : "N/A",
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="border-b border-gray-100 pb-2"
                  >
                    <label className="block text-sm uppercase tracking-widest text-gray-400 mb-2">
                      {item.label}
                    </label>
                    <span className="text-base text-gray-700">
                      {item.value || "\u00A0"}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-white p-6 md:p-10 shadow-sm flex flex-col h-full">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-xl font-serif text-gray-800 mb-1">
                    Primary Address
                  </h2>
                  <p className="text-sm text-gray-400">
                    Your default shipping destination.
                  </p>
                </div>
                <MapPin size={20} className="text-gray-400" />
              </div>

              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-gray-50 rounded-full">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="text-gray-600"
                  >
                    <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                    <polyline points="9 22 9 12 15 12 15 22"></polyline>
                  </svg>
                </div>
                <span className="text-sm font-medium text-gray-700">Home</span>
                <span className="bg-[#e7f6ed] text-[#34a853] text-[8px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-sm ml-auto">
                  Default
                </span>
              </div>

              <div className="text-sm text-gray-500 leading-relaxed space-y-1">
                {hasAddress ? (
                  <>
                    <p className="font-medium text-gray-700">
                      {filteredAddressLines.slice(0, 2).join(", ")}
                    </p>
                    {filteredAddressLines.length > 2 && (
                      <p>{filteredAddressLines.slice(2).join(", ")}</p>
                    )}
                  </>
                ) : (
                  <p className="italic">No address provided.</p>
                )}
              </div>

              <Link
                href="/user/address"
                className="w-full text-center block bg-gray-50 py-4 mt-10 text-sm font-semibold uppercase tracking-[0.2em] text-gray-600 hover:bg-gray-100 transition-colors"
              >
                Manage Addresses
              </Link>
            </section>

            <section className="bg-white p-8 shadow-sm flex flex-col sm:flex-row justify-between items-center group gap-6">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center group-hover:bg-gray-100 transition-colors">
                  <Lock size={20} className="text-gray-400" />
                </div>
                <div>
                  <h2 className="text-lg font-serif text-gray-800 mb-0.5">
                    Login & Security
                  </h2>
                  <p className="text-sm text-gray-400">
                    Profile updated: {lastUpdate}
                  </p>
                </div>
              </div>

              <Link
                href="/user/settings"
                className="w-full sm:w-auto text-center border border-gray-200 px-8 py-3 text-xs uppercase tracking-[0.15em] text-gray-600 font-medium hover:border-gray-800 hover:text-gray-800 transition-all"
              >
                Change Password
              </Link>
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
