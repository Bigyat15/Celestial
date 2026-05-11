"use client";

import { useRouter, useParams } from "next/navigation";
import React, { useState } from "react";
import Link from "next/link";
import {
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  ChevronLeft,
} from "lucide-react";

export default function AdminResetPassword() {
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
      setMessage("Your administrator password has been reset successfully.");

      // Redirect to admin login after 3 seconds
      setTimeout(() => {
        router.push("/admin/login");
      }, 3000);
    } catch (err) {
      setStatus("error");
      setMessage("An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-gray-900">
      <header className="p-6 px-10 flex justify-between items-center bg-white border-b border-gray-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black flex items-center justify-center transform rotate-45">
            <div className="w-4 h-4 border-2 border-white"></div>
          </div>
          <h1 className="text-xl font-bold tracking-[0.2em] font-serif uppercase">
            Celestial Admin
          </h1>
        </div>
        <div className="flex items-center gap-8 text-sm font-medium text-gray-500">
          <Link
            href="/admin/login"
            className="flex items-center gap-2 hover:text-black transition-colors"
          >
            <ChevronLeft size={16} />
            Back to Login
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 md:p-6 bg-gray-50 overflow-hidden">
        <div className="bg-white rounded-[2rem] shadow-2xl overflow-hidden flex w-full max-w-[1200px] min-h-[600px]">
          <div className="hidden md:block w-1/2 relative">
            <img
              src="/assets/admin_login_bg.png"
              alt="Luxury Cosmetic Textures"
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-16 left-12 right-12 text-white">
              <h2 className="text-4xl lg:text-5xl font-serif italic leading-tight mb-4">
                Excellence in every detail.
              </h2>
              <p className="text-xs lg:text-sm font-bold tracking-[0.3em] uppercase opacity-70">
                Administrative Portal V2.4
              </p>
            </div>
          </div>

          <div className="w-full md:w-1/2 flex flex-col justify-center p-8 lg:p-12">
            <div className="max-w-md mx-auto w-full">
              {status !== "success" ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="mb-8">
                    <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 border border-gray-100">
                      <Lock size={20} className="text-gray-400" />
                    </div>
                    <h3 className="text-4xl font-serif font-bold text-gray-900 mb-2">
                      Set New Password
                    </h3>
                    <p className="text-gray-500 text-sm">
                      Please set a secure new password for your administrator
                      account.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {status === "error" && (
                      <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-3">
                        <XCircle size={18} />
                        {message}
                      </div>
                    )}

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                          New Password
                        </label>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-black transition-colors">
                            <Lock size={18} />
                          </div>
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full h-12 pl-12 pr-12 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all text-sm font-medium"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute inset-y-0 right-4 flex items-center text-gray-400 hover:text-black transition-colors"
                          >
                            {showPassword ? (
                              <EyeOff size={18} />
                            ) : (
                              <Eye size={18} />
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                          Confirm Password
                        </label>
                        <div className="relative group">
                          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-black transition-colors">
                            <Lock size={18} />
                          </div>
                          <input
                            type={showPassword ? "text" : "password"}
                            required
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full h-12 pl-12 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all text-sm font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-[#2d2d2d] text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#1a1a1a] transform active:scale-[0.98] transition-all disabled:opacity-70 shadow-lg shadow-black/10 flex items-center justify-center gap-2"
                    >
                      {loading
                        ? "Updating..."
                        : "Update Administrator Password"}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="text-center py-8 animate-in fade-in zoom-in duration-500">
                  <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-100">
                    <CheckCircle2 size={40} className="text-green-600" />
                  </div>
                  <h3 className="text-3xl font-serif font-bold text-gray-900 mb-4">
                    Password Set!
                  </h3>
                  <p className="text-gray-500 text-sm leading-relaxed mb-10">
                    Your administrator password has been updated. You are being
                    redirected to the login page.
                  </p>
                  <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-black animate-progress w-full transition-all duration-[3000ms]" />
                  </div>
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-gray-50">
                <p className="text-[10px] leading-relaxed text-gray-400 font-medium">
                  Unauthorized access is prohibited. All activities are logged.
                  <br />
                  Protected by Celestial Security Systems ™
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="p-6 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
        <p>© 2025 Celestial Beauty Inc. Internal Use Only.</p>
        <div className="flex items-center gap-8">
          <Link href="#" className="hover:text-black transition-colors">
            System Status
          </Link>
          <Link href="#" className="hover:text-black transition-colors">
            Privacy Policy
          </Link>
          <Link href="#" className="hover:text-black transition-colors">
            Contact IT Support
          </Link>
        </div>
      </footer>
    </div>
  );
}
