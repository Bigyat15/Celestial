"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Lock,
  Mail,
  Key,
  CheckSquare,
  Square,
  ChevronLeft,
  Eye,
  EyeOff,
  CheckCircle2,
} from "lucide-react";
import Link from "next/link";

export default function AdminLogin() {
  const router = useRouter();
  const [view, setView] = useState<"login" | "recover">("login");
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });
  const [recoverEmail, setRecoverEmail] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLoginData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginData.email,
          password: loginData.password,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        router.push("/admin");
      } else {
        setError(data.message || "Invalid credentials. Please try again.");
      }
    } catch (err) {
      setError("Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/admin/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: recoverEmail }),
      });

      const data = await res.json();

      if (res.ok) {
        setSubmitted(true);
      } else {
        setError(data.message || "An error occurred. Please try again.");
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const switchView = (newView: "login" | "recover") => {
    setView(newView);
    setError("");
    setSubmitted(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white font-sans text-gray-900">
      <header className="p-6 px-4 md:px-10 flex flex-col sm:flex-row justify-between items-center gap-4 bg-white border-b border-gray-50">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-black flex items-center justify-center transform rotate-45">
            <div className="w-4 h-4 border-2 border-white"></div>
          </div>
          <h1 className="text-xl font-bold tracking-[0.2em] font-serif uppercase">
            Celestial Admin
          </h1>
        </div>
        <div className="flex items-center gap-4 md:gap-8 text-xs md:text-sm font-medium text-gray-500">
          <Link href="#" className="hover:text-black transition-colors">
            Help Center
          </Link>
          <Link
            href="/"
            className="flex items-center gap-2 hover:text-black transition-colors"
          >
            <ChevronLeft size={16} />
            Back to Store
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
              {view === "login" ? (
                <div className="animate-in fade-in slide-in-from-right-4 duration-500">
                  <div className="mb-8">
                    <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 border border-gray-100">
                      <Lock size={20} className="text-gray-400" />
                    </div>
                    <h3 className="text-4xl font-serif font-bold text-gray-900 mb-2">
                      Welcome Back
                    </h3>
                    <p className="text-gray-500 text-sm">
                      Please sign in to access the management dashboard.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {error && (
                      <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
                        {error}
                      </div>
                    )}

                    <div className="space-y-2">
                      <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                        Admin ID or Email
                      </label>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-black transition-colors">
                          <Mail size={18} />
                        </div>
                        <input
                          type="email"
                          name="email"
                          value={loginData.email}
                          onChange={handleChange}
                          placeholder="admin@celestialbeauty.com"
                          required
                          className="w-full h-12 pl-12 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all text-sm font-medium"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center pl-1">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                          Password
                        </label>
                      </div>
                      <div className="relative group">
                        <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-black transition-colors">
                          <Key size={18} />
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          name="password"
                          value={loginData.password}
                          onChange={handleChange}
                          placeholder="••••••••"
                          required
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

                    <div className="flex justify-start pt-1">
                      <button
                        type="button"
                        onClick={() => switchView("recover")}
                        className="text-[10px] font-bold text-black uppercase tracking-widest hover:underline transition-colors cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full h-12 bg-[#2d2d2d] text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#1a1a1a] transform active:scale-[0.98] transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-lg shadow-black/10 flex items-center justify-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                          Signing In...
                        </>
                      ) : (
                        "Sign In to Dashboard"
                      )}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="animate-in fade-in slide-in-from-left-4 duration-500">
                  {!submitted ? (
                    <>
                      <div className="mb-8">
                        <button
                          onClick={() => switchView("login")}
                          className="flex items-center gap-2 text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-black transition-colors mb-6 group"
                        >
                          <ChevronLeft
                            size={16}
                            className="group-hover:-translate-x-1 transition-transform"
                          />
                          Back to Login
                        </button>
                        <div className="w-12 h-12 bg-gray-50 rounded-xl flex items-center justify-center mb-6 border border-gray-100">
                          <Mail size={20} className="text-gray-400" />
                        </div>
                        <h3 className="text-4xl font-serif font-bold text-gray-900 mb-2">
                          Recover Access
                        </h3>
                        <p className="text-gray-500 text-sm">
                          Enter your administrator email to receive reset
                          instructions.
                        </p>
                      </div>

                      <form
                        onSubmit={handleRecoverSubmit}
                        className="space-y-6"
                      >
                        {error && (
                          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-xl text-sm font-medium">
                            {error}
                          </div>
                        )}

                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest pl-1">
                            Admin Email
                          </label>
                          <div className="relative group">
                            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-gray-400 group-focus-within:text-black transition-colors">
                              <Mail size={18} />
                            </div>
                            <input
                              type="email"
                              required
                              value={recoverEmail}
                              onChange={(e) => setRecoverEmail(e.target.value)}
                              placeholder="admin@celestialbeauty.com"
                              className="w-full h-12 pl-12 bg-gray-50 border border-gray-100 rounded-xl focus:bg-white focus:border-black focus:ring-4 focus:ring-black/5 outline-none transition-all text-sm font-medium"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={loading}
                          className="w-full h-12 bg-[#2d2d2d] text-white rounded-xl font-bold text-sm tracking-wide hover:bg-[#1a1a1a] transform active:scale-[0.98] transition-all disabled:opacity-70 shadow-lg shadow-black/10 flex items-center justify-center gap-2"
                        >
                          {loading ? "Sending..." : "Send Reset Link"}
                        </button>
                      </form>
                    </>
                  ) : (
                    <div className="text-center py-8">
                      <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-green-100">
                        <CheckCircle2 size={40} className="text-green-600" />
                      </div>
                      <h3 className="text-3xl font-serif font-bold text-gray-900 mb-4">
                        Instructions Sent
                      </h3>
                      <p className="text-gray-500 text-sm leading-relaxed mb-10">
                        We've sent an email to{" "}
                        <span className="font-bold text-gray-900">
                          {recoverEmail}
                        </span>{" "}
                        with instructions to reset your administrator password.
                      </p>
                      <button
                        onClick={() => switchView("login")}
                        className="w-full h-12 bg-gray-900 text-white rounded-xl font-bold text-sm flex items-center justify-center hover:bg-black transition-all"
                      >
                        Return to Login
                      </button>
                    </div>
                  )}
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

      <footer className="p-6 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-6 md:gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center md:text-left">
        <p>© 2025 Celestial Beauty Inc. Internal Use Only.</p>
        <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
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
