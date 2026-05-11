"use client";

import React, { useState, useEffect } from "react";
import {
  Mail,
  Instagram,
  Phone,
  Send,
  Loader2,
  CheckCircle2,
  ArrowRight,
  ChevronDown,
} from "lucide-react";

export default function ContactPage() {
  const [contactInfo, setContactInfo] = useState({
    address: "123 Beauty Lane, Glow City, GC 12345",
    email: "hello@celestialbeauty.com",
    phone: "+1 (555) 000-0000",
    whatsapp: null,
    facebook: null,
    instagram: null,
  });
  const [loading, setLoading] = useState(true);
  const [formStatus, setFormStatus] = useState<
    "idle" | "submitting" | "success"
  >("idle");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [selectedReason, setSelectedReason] = useState("");
  const [storeName, setStoreName] = useState("Celestial Beauty");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    topic: "",
    details: "",
  });
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const contactReasons = [
    { value: "support", label: "Customer Support" },
    { value: "order", label: "Order Inquiry" },
    { value: "missing_order", label: "My order is missing" },
    { value: "partnership", label: "Partnership / Collaboration" },
    { value: "feedback", label: "Feedback" },
    { value: "other", label: "Other" },
  ];

  const fetchInitialData = async () => {
    try {
      const [resContact, resSettings] = await Promise.all([
        fetch("/api/contact"),
        fetch("/api/settings/public"),
      ]);

      if (resContact.ok) {
        const data = await resContact.json();
        setContactInfo(data);
      }

      if (resSettings.ok) {
        const data = await resSettings.json();
        setStoreName(data.storeName || "Celestial Beauty");
      }
    } catch (error) {
      console.error("Error fetching initial data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) {
      setError("Please select a reason for contacting us.");
      return;
    }
    setError(null);
    setFormStatus("submitting");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          reason: selectedReason,
        }),
      });

      if (res.ok) {
        setFormStatus("success");
        // Clear form
        setFormData({ name: "", email: "", topic: "", details: "" });
        setSelectedReason("");
        setTimeout(() => setFormStatus("idle"), 5000);
      } else {
        const data = await res.json();
        setError(data.message || "Something went wrong. Please try again.");
        setFormStatus("idle");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      setError("Failed to connect to the server. Please check your internet.");
      setFormStatus("idle");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white text-gray-400">
        <Loader2 className="animate-spin" size={32} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-200 font-sans text-gray-600 selection:bg-stone-100">
      <header className="pt-32 pb-16 border-b border-stone-500">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-8xl font-serif tracking-tight leading-none mb-8">
            Contact Us
          </h1>
          <p className="text-lg md:text-xl text-gray-600 font-light max-w-2xl mx-auto leading-relaxed">
            Have a question about our products or an order? Our team is here to
            help you glow from morning to night.
          </p>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-20">
          <div className="lg:col-span-1 space-y-6">
            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow relative">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-4 flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Mail size={14} /> Customer Service
                </span>
                {copiedEmail && (
                  <span className="text-[10px] text-stone-400 animate-in fade-in zoom-in font-medium">
                    Copied!
                  </span>
                )}
              </h2>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  if (contactInfo.email) {
                    navigator.clipboard.writeText(contactInfo.email);
                    setCopiedEmail(true);
                    setTimeout(() => setCopiedEmail(false), 2000);
                  }
                }}
                className="text-lg font-medium text-gray-600 hover:opacity-60 transition break-all text-left w-full cursor-pointer"
                title="Click to copy email"
              >
                {contactInfo.email}
              </button>
              <p className="text-stone-400 text-[10px] mt-4 uppercase tracking-widest font-medium">
                Mon – Fri / 9am – 5pm
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-4 flex items-center gap-2">
                <Phone size={14} /> Direct Line
              </h2>
              <a className="text-lg font-medium text-gray-600 hover:opacity-60 transition">
                {contactInfo.phone}
              </a>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-4">
                Mailing Address
              </h2>
              <p className="text-lg font-medium text-gray-600 leading-relaxed ">
                {contactInfo.address}
              </p>
            </div>

            <div className="bg-white p-8 rounded-3xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow">
              <h2 className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-400 mb-4 flex items-center gap-2">
                <Instagram size={14} /> Social Presence
              </h2>
              <a
                href={contactInfo.instagram || "https://instagram.com"}
                target="_blank"
                className="text-xl font-medium text-gray-600 hover:opacity-60 transition"
              >
                @celestial_beauty
              </a>
            </div>
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white p-10 md:p-12 rounded-[2rem] border border-stone-100 shadow-xl shadow-stone-200/40 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-stone-50 rounded-bl-full opacity-50"></div>

              {formStatus === "success" ? (
                <div className="py-20 text-center animate-in fade-in zoom-in duration-700">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-stone-50 text-stone-800 rounded-full mb-6">
                    <CheckCircle2 size={32} strokeWidth={1.5} />
                  </div>
                  <h3 className="text-3xl font-serif mb-3 text-gray-900">
                    Message Received
                  </h3>
                  <p className="text-gray-500 font-light">
                    Thank you for reaching out. We'll be in touch shortly.
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={handleFormSubmit}
                  className="relative z-10 space-y-10"
                >
                  <div>
                    <h3 className="text-3xl font-medium text-gray-600  mb-2">
                      Send a Message
                    </h3>
                    <p className="text-stone-400 text-sm">
                      We'd love to hear from you.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full bg-stone-50 border border-transparent rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-stone-200 transition-all text-stone-700"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">
                        Email Address
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        className="w-full bg-stone-50 border border-transparent rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-stone-200 transition-all text-stone-700"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">
                        Contact Reason
                      </label>
                      <div
                        className="relative"
                        tabIndex={0}
                        onBlur={(e) => {
                          if (!e.currentTarget.contains(e.relatedTarget)) {
                            setIsDropdownOpen(false);
                          }
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                          className="w-full bg-stone-50 border border-transparent rounded-2xl py-4 pl-6 pr-12 outline-none focus:bg-white focus:border-stone-200 transition-all text-left flex items-center justify-between"
                        >
                          <span
                            className={
                              selectedReason
                                ? "text-stone-700"
                                : "text-stone-400"
                            }
                          >
                            {selectedReason
                              ? contactReasons.find(
                                  (r) => r.value === selectedReason,
                                )?.label
                              : "Select a reason..."}
                          </span>
                          <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-stone-400">
                            <ChevronDown
                              size={20}
                              className={`transition-transform duration-200 ${isDropdownOpen ? "rotate-180" : ""}`}
                            />
                          </div>
                        </button>

                        {isDropdownOpen && (
                          <div className="absolute z-20 w-full mt-2 bg-white border border-stone-100 rounded-2xl shadow-lg overflow-hidden flex flex-col py-2 animate-in fade-in slide-in-from-top-2 duration-200">
                            {contactReasons.map((reason) => (
                              <button
                                key={reason.value}
                                type="button"
                                onClick={() => {
                                  setSelectedReason(reason.value);
                                  setIsDropdownOpen(false);
                                }}
                                className={`w-full text-left px-6 py-3 hover:bg-stone-50 transition-colors ${selectedReason === reason.value ? "bg-stone-50 font-medium text-stone-700" : "text-stone-600"}`}
                              >
                                {reason.label}
                              </button>
                            ))}
                          </div>
                        )}
                        <select
                          required
                          value={selectedReason}
                          onChange={(e) => setSelectedReason(e.target.value)}
                          className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
                          tabIndex={-1}
                          aria-hidden="true"
                        >
                          <option value="" disabled>
                            Select a reason...
                          </option>
                          {contactReasons.map((r) => (
                            <option key={r.value} value={r.value}>
                              {r.label}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">
                        Topic
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.topic}
                        onChange={(e) =>
                          setFormData({ ...formData, topic: e.target.value })
                        }
                        className="w-full bg-stone-50 border border-transparent rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-stone-200 transition-all text-stone-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-widest text-stone-400 ml-1">
                      Tell us the details
                    </label>
                    <textarea
                      required
                      rows={4}
                      value={formData.details}
                      onChange={(e) =>
                        setFormData({ ...formData, details: e.target.value })
                      }
                      className="w-full bg-stone-50 border border-transparent rounded-2xl py-4 px-6 outline-none focus:bg-white focus:border-stone-200 transition-all resize-none text-stone-700"
                    />
                  </div>

                  {error && (
                    <div className="bg-red-50 text-red-500 p-4 rounded-xl text-xs font-medium animate-in fade-in slide-in-from-top-1">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={formStatus === "submitting"}
                    className="w-full h-16 bg-stone-600 text-white flex items-center justify-center gap-3 text-xs font-bold uppercase tracking-widest rounded-2xl hover:bg-stone-400 transition-all group active:scale-[0.98] shadow-lg shadow-stone-200"
                  >
                    {formStatus === "submitting" ? (
                      <Loader2 className="animate-spin" size={20} />
                    ) : (
                      <>
                        <span>Send Message</span>
                        <ArrowRight
                          size={16}
                          className="group-hover:translate-x-1 transition-transform"
                        />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </main>

      <footer className="py-20 border-t border-stone-600 text-center select-none overflow-hidden bg-stone-200 shadow-lg">
        <span className="text-[10vw] md:text-[8vw] font-serif tracking-tighter hover:text-gray-400 text-gray-600 duration-400 uppercase whitespace-nowrap">
          {storeName}
        </span>
      </footer>
    </div>
  );
}
