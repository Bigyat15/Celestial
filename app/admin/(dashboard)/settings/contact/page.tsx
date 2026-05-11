"use client";

import React, { useState, useEffect } from "react";
import {
  Info,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Instagram,
  Save,
  Loader2,
  MessageSquare,
  Eye,
  Globe,
  Smartphone,
  Check,
  CheckCircle2,
} from "lucide-react";
import Modal from "@/components/admin/Modal";

export default function ContactSettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [contact, setContact] = useState({
    address: "",
    email: "",
    phone: "",
    whatsapp: "",
    facebook: "",
    instagram: "",
  });



  const fetchContactInfo = async () => {
    try {
      const res = await fetch("/api/admin/contact");
      if (res.ok) {
        const data = await res.json();
        setContact(data);
      }
    } catch (error) {
      console.error("Error fetching contact info:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setSaving(true);
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/contact", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(contact),
      });
      if (res.ok) {
        setSuccess(true);
        setShowSuccessModal(true);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        const data = await res.json();
        console.error("Failed to update settings:", data.message);
      }
    } catch (error) {
      console.error("Error saving contact info:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setContact((prev) => ({ ...prev, [name]: value }));
  };

  useEffect(() => {
    fetchContactInfo();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4">
        <Loader2 className="animate-spin text-gray-400" size={48} />
        <p className="text-gray-500 font-medium font-serif italic">
          Loading store coordinates...
        </p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-[1400px] mx-auto space-y-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-gray-100 pb-3">
        <div className="space-y-1">


          <p className="text-gray-500 text-lg font-medium ">
            Configure how your coordinates appear on the public contact page.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {success && (
            <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-4 py-2 rounded-xl">
              <CheckCircle2 size={16} />
              <span className="text-xs font-black uppercase tracking-widest">Saved Successfully</span>
            </div>
          )}
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
       
        <div className="lg:col-span-2 space-y-10">
      
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <Info size={18} className="text-gray-400" />
              Contact Details
            </h3>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  Store Address
                </label>
                <div className="relative">
                  <MapPin
                    className="absolute left-4 top-4 text-gray-400"
                    size={18}
                  />
                  <textarea
                    name="address"
                    value={contact.address}
                    onChange={handleChange}
                    rows={3}
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-transparent rounded-xl text-base focus:bg-white focus:border-black outline-none transition-all resize-none"
                    placeholder="123 Beauty Lane..."
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  Public Email
                </label>
                <div className="relative">
                  <Mail
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="email"
                    name="email"
                    value={contact.email}
                    onChange={handleChange}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-transparent rounded-xl text-base focus:bg-white focus:border-black outline-none transition-all"
                    placeholder="hello@celestial.com"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                    size={18}
                  />
                  <input
                    type="text"
                    name="phone"
                    value={contact.phone}
                    onChange={handleChange}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-transparent rounded-xl text-base focus:bg-white focus:border-black outline-none transition-all"
                    placeholder="+1 (555) 000-0000"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Social Links Card */}
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 flex flex-col">
            <h3 className="text-sm font-bold text-gray-900 uppercase tracking-widest flex items-center gap-2">
              <MessageSquare size={18} className="text-gray-400" />
              Social Links
            </h3>

            <div className="space-y-4 flex-1">
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  WhatsApp
                </label>
                <div className="relative">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 bg-emerald-500 rounded-sm flex items-center justify-center text-white text-xs font-black">
                    W
                  </div>
                  <input
                    type="text"
                    name="whatsapp"
                    value={contact.whatsapp || ""}
                    onChange={handleChange}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-transparent rounded-xl text-base focus:bg-white focus:border-black outline-none transition-all"
                    placeholder="wa.me/number"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  Facebook
                </label>
                <div className="relative">
                  <Facebook
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-600"
                    size={18}
                  />
                  <input
                    type="text"
                    name="facebook"
                    value={contact.facebook || ""}
                    onChange={handleChange}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-transparent rounded-xl text-base focus:bg-white focus:border-black outline-none transition-all"
                    placeholder="facebook.com/yourpage"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-widest pl-1">
                  Instagram
                </label>
                <div className="relative">
                  <Instagram
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-600"
                    size={18}
                  />
                  <input
                    type="text"
                    name="instagram"
                    value={contact.instagram || ""}
                    onChange={handleChange}
                    className="w-full h-12 pl-12 pr-4 bg-gray-50 border border-transparent rounded-xl text-base focus:bg-white focus:border-black outline-none transition-all"
                    placeholder="instagram.com/yourhandle"
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-14 mt-4 bg-stone-500 text-white rounded-2xl font-black tracking-[0.2em] uppercase text-xs flex items-center justify-center gap-3 hover:bg-stone-800 transition-all active:scale-[0.98] shadow-lg shadow-stone-200/50 disabled:opacity-50 cursor-pointer group"
            >
              {saving ? (
                <Loader2 className="animate-spin" size={18} />
              ) : success ? (
                <Check size={18} />
              ) : (
                <Save className="group-hover:scale-110 transition-transform" size={18} />
              )}
              {saving ? "Saving Changes..." : success ? "Settings Updated" : "Save All Settings"}
            </button>
          </div>
        </div>

        {/* Right Column - Preview */}
        <div className="lg:col-span-1">
          <div className="sticky top-8 space-y-6">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-xs font-black text-gray-400 uppercase tracking-[0.2em] flex items-center gap-2">
                <Globe size={14} className="text-stone-300" /> Storefront Preview
              </h3>
              <span className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Live Sync
              </span>
            </div>

            <div className="bg-stone-50 border border-stone-100 rounded-[2.5rem] p-8 shadow-inner-sm space-y-6 overflow-hidden relative">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/40 rounded-full blur-3xl pointer-events-none" />

              <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm space-y-3 transform transition-all duration-300 hover:scale-[1.02]">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-stone-300 flex items-center gap-2">
                  <Mail size={12} /> Email Address
                </h4>
                <p className="text-base font-medium text-stone-700 truncate">
                  {contact.email || "hello@example.com"}
                </p>
              </div>
              <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm space-y-3 transform transition-all duration-300 hover:scale-[1.02]">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-stone-300 flex items-center gap-2">
                  <MapPin size={12} /> Address
                </h4>
                <p className="text-base font-medium text-stone-700 leading-relaxed">
                  {contact.address || "123 Beauty Lane, City"}
                </p>
              </div>

              <div className="bg-white p-6 rounded-3xl border border-stone-100 shadow-sm space-y-4">
                <h4 className="text-[11px] font-black uppercase tracking-widest text-stone-300">Social Links</h4>
                <div className="flex gap-3">
                  {contact.instagram && <Instagram size={18} className="text-pink-500 opacity-80" />}
                  {contact.facebook && <Facebook size={18} className="text-blue-600 opacity-80" />}
                  {contact.whatsapp && (
                    <div className="w-[18px] h-[18px] bg-emerald-500 rounded-sm flex items-center justify-center text-white text-[11px] font-black">W</div>
                  )}
                  {!contact.instagram && !contact.facebook && !contact.whatsapp && (
                    <span className="text-xs text-stone-300 font-medium font-serif italic italic">No links configured</span>
                  )}
                </div>
              </div>

              <div className="pt-4 text-center">
                <p className="text-[11px] font-black text-stone-300 uppercase tracking-[0.3em]">Celestial Beauty</p>
              </div>
            </div>

            <div className="bg-amber-50 rounded-2xl p-4 border border-amber-100 flex gap-3">
              <Info className="text-amber-500 shrink-0" size={16} />
              <p className="text-sm text-amber-700 font-medium leading-relaxed">
                Changes saved here will reflect immediately on your public contact page for all customers.
              </p>
            </div>
          </div>
        </div>
      </form>

      <Modal
        isOpen={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Settings Updated!"
        message="Your store contact information has been successfully updated and is now live for all customers."
        type="success"
      />

    </div>
  );
}
