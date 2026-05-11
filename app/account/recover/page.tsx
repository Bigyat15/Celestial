"use client";

import { useRouter } from "next/navigation";
import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Mail, CheckCircle2 } from "lucide-react";

export default function RecoverPassword() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/account/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "An error occurred. Please try again.");
        return;
      }

      setSubmitted(true);
      
      // In development, we can log the debug link if it's returned
      if (data.debug_link) {
        console.log("DEBUG: Reset Link:", data.debug_link);
      }
    } catch (err) {
      setError("An error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col lg:flex-row overflow-hidden p-2">
      <div className="w-full lg:w-1/2 h-80 sm:h-96 md:h-[500px] lg:h-auto relative">
        <img
          src="https://i.pinimg.com/736x/3c/2d/5b/3c2d5bacd062f5c8a4f44f7830538f53.jpg"
          alt="Celestial Beauty"
          className="w-full h-full object-cover shadow-2xl"
        />
      </div>

      <div className="p-8 md:p-12 lg:p-20 w-full lg:w-1/2 flex flex-col items-center justify-center bg-white shadow-xl relative">
        <Link 
          href="/account/login" 
          className="absolute top-8 left-8 flex items-center gap-2 text-stone-400 hover:text-stone-800 transition-colors text-sm uppercase tracking-widest font-medium group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Back to Login
        </Link>

        <div className="w-full max-w-md text-center">
          {!submitted ? (
            <>
              <h1 className="text-4xl font-serif italic text-stone-800 mb-4">Recover Access</h1>
              <p className="text-stone-500 mb-10 font-light leading-relaxed">
                Enter your email address below and we'll send you instructions to reset your password.
              </p>

              <form onSubmit={handleSubmit} className="space-y-6 text-left">
                {error && (
                  <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm font-medium">
                    {error}
                  </div>
                )}

                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-300 group-focus-within:text-stone-500 transition-colors" size={20} />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email Address"
                    className="w-full h-14 bg-stone-50 border border-stone-200 text-lg rounded-xl pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-stone-400 transition-all font-light"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-stone-600 text-white rounded-xl font-bold uppercase tracking-widest hover:bg-stone-500 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-lg shadow-stone-200"
                >
                  {loading ? "Sending Instructions..." : "Reset Password"}
                </button>
              </form>
            </>
          ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
              <div className="w-20 h-20 bg-stone-50 rounded-full flex items-center justify-center mx-auto mb-8 border border-stone-100 shadow-inner">
                <CheckCircle2 size={40} className="text-stone-800" />
              </div>
              <h1 className="text-3xl font-serif italic text-stone-800 mb-4">Instructions Sent</h1>
              <p className="text-stone-500 mb-10 font-light leading-relaxed">
                If an account exists for <span className="font-semibold text-stone-800">{email}</span>, you will receive an email shortly with reset instructions.
              </p>
              <Link
                href="/account/login"
                className="inline-block w-full py-4 border border-stone-200 text-stone-600 rounded-xl font-bold uppercase tracking-widest hover:bg-stone-50 transition-all active:scale-[0.98]"
              >
                Return to Login
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
