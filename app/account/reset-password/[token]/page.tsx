"use client";

import { useRouter, useParams } from "next/navigation";
import React, { useState } from "react";
import Link from "next/link";
import { Lock, Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";

export default function ResetPassword() {
  const router = useRouter();
  const params = useParams();
  const token = params?.token as string;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setStatus("error");
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setStatus("idle");

    try {
      const res = await fetch("/api/account/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus("error");
        setMessage(data.message || "Failed to reset password.");
        return;
      }

      setStatus("success");
      setMessage("Your password has been reset successfully.");

      // Redirect based on role
      const redirectPath = data.role?.toLowerCase() === "admin" ? "/admin/login" : "/account/login";
      
      // Redirect after 3 seconds
      setTimeout(() => {
        router.push(redirectPath);
      }, 3000);
    } catch (err) {
      setStatus("error");
      setMessage("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col lg:flex-row overflow-hidden p-2">
      <div className="w-full lg:w-1/2 h-80 sm:h-96 md:h-[500px] lg:h-auto relative">
        <img
          src="https://i.pinimg.com/736x/3c/2d/5b/3c2d5bacd062f5c8a4f44f7830538f53.jpg"
          alt="image"
          className="w-full h-full object-cover shadow-2xl"
        />
      </div>

      <div className="p-8 md:p-12 lg:p-20 w-full lg:w-1/2 flex flex-col items-center justify-center bg-white shadow-xl relative">
        <div className="w-full max-w-md text-center">
          {status !== "success" ? (
            <>
              <h1 className="text-4xl font-serif italic text-stone-800 mb-4">Set New Password</h1>
              <p className="text-stone-500 mb-10 font-light leading-relaxed">
                Please enter a secure new password for your Celestial Beauty account.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6 text-left">
                {status === "error" && (
                  <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm font-medium flex items-center gap-3">
                    <XCircle size={18} />
                    {message}
                  </div>
                )}

                <div className="space-y-4">
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300 group-focus-within:text-stone-500 transition-colors" size={20} />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="New Password"
                      className="w-full h-14 bg-stone-50 border border-stone-200 text-lg rounded-xl pl-12 pr-12 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all font-light"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-300 hover:text-stone-500 transition-colors"
                    >
                      {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>

                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300 group-focus-within:text-stone-500 transition-colors" size={20} />
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm New Password"
                      className="w-full h-14 bg-stone-50 border border-stone-200 text-lg rounded-xl pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all font-light"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-stone-600 text-white rounded-xl font-bold uppercase tracking-widest hover:bg-stone-500 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-lg shadow-stone-200"
                >
                  {loading ? "Updating..." : "Update Password"}
                </button>
              </form>
            </>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-stone-100 shadow-inner">
                <CheckCircle2 size={40} className="text-stone-800" />
              </div>
              <h1 className="text-3xl font-serif italic text-stone-800 mb-4">Password Reset!</h1>
              <p className="text-stone-500 mb-10 font-light leading-relaxed">
                {message} You are being redirected to the login page.
              </p>
              <div className="w-full h-1.5 bg-stone-100 rounded-full overflow-hidden">
                <div className="h-full bg-stone-800 animate-progress" />
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
