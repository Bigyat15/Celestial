"use client";

import React from "react";

export default function SignOutButton() {
  const handleSignOut = async () => {
    try {
      const res = await fetch("/api/account/signout", { method: "POST" });
      if (res.ok) {
        window.location.href = "/account/login";
      }
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <button
      onClick={handleSignOut}
      className="border border-gray-300 px-6 py-2 text-xs uppercase tracking-widest flex items-center gap-2 hover:bg-gray-50 transition-colors w-fit"
    >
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
      >
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
        <polyline points="16 17 21 12 16 7"></polyline>
        <line x1="21" y1="12" x2="9" y2="12"></line>
      </svg>
      Sign Out
    </button>
  );
}
