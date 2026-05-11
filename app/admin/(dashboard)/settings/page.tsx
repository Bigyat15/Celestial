"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Image as ImageIcon,
  Upload,
  Copy,
  RefreshCw,
  Plus,
  Pencil,
  CheckCircle2,
  AlertTriangle,
  CreditCard,
  Truck,
  BarChart3,
  Mail,
  ChevronDown,
  Bell,
  Loader2,
} from "lucide-react";

export default function SettingsPage() {
  const [resetting, setResetting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [settings, setSettings] = useState({
    storeName: "",
    supportEmail: "",
    description: "",
    announcement: "",
  });

  const fetchSettings = async () => {
    try {
      const res = await fetch("/api/admin/settings/system");
      if (res.ok) {
        const data = await res.json();
        setSettings({
          storeName: data.storeName || "",
          supportEmail: data.supportEmail || "",
          description: data.description || "",
          announcement: data.announcement || "",
        });
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSaveGeneral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/settings/system", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        setMessage({ type: "success", text: "Settings updated successfully!" });
        setTimeout(() => setMessage(null), 3000);
      } else {
        setMessage({ type: "error", text: "Failed to update settings." });
      }
    } catch (error) {
      setMessage({ type: "error", text: "An error occurred while saving." });
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefault = () => {
    setSettings({
      storeName: "Celestial Beauty",
      supportEmail: "support@celestialbeauty.com",
      description:
        "Premium luxury skincare and beauty products for the modern celestial being.",
      announcement: "Get the Glow You Deserve ✨ Shop Now!",
    });
  };

  const handleResetPassword = async () => {
    setResetting(true);
    setMessage(null);

    try {
      // Get current admin's email
      const profileRes = await fetch("/api/profile");
      const profileData = await profileRes.json();
      const email = profileData?.user?.email;

      if (!email) {
        setMessage({ type: "error", text: "Could not find admin email." });
        return;
      }

      const recoverRes = await fetch("/api/admin/recover", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (recoverRes.ok) {
        setMessage({
          type: "success",
          text: `Reset Password link sent to ${email}!`,
        });
      } else {
        const errData = await recoverRes.json();
        setMessage({
          type: "error",
          text: errData.message || "Failed to send reset link.",
        });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Error triggering reset." });
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="p-8 max-w-[800px] mx-auto space-y-8">
      {message && (
        <div
          className={`p-4 rounded-xl text-sm font-medium animate-in fade-in zoom-in duration-300 ${message.type === "success" ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-rose-50 text-rose-700 border border-rose-100"}`}
        >
          {message.text}
        </div>
      )}

      <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-900 font-serif">
            General Configuration
          </h3>
          <button
            onClick={handleResetDefault}
            className="text-[10px] font-bold text-gray-400 uppercase tracking-widest hover:text-black transition-colors cursor-pointer"
          >
            Reset Default
          </button>
        </div>

        <form onSubmit={handleSaveGeneral} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] pl-1">
                Store Name
              </label>
              <input
                type="text"
                value={settings.storeName}
                onChange={(e) =>
                  setSettings({ ...settings, storeName: e.target.value })
                }
                placeholder="Celestial Beauty"
                className="w-full h-12 px-4 bg-gray-50 border border-transparent rounded-xl text-sm font-medium focus:bg-white focus:border-gray-200 outline-none transition-all placeholder:text-gray-300"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] pl-1">
                Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) =>
                  setSettings({ ...settings, supportEmail: e.target.value })
                }
                placeholder="support@celestialbeauty.com"
                className="w-full h-12 px-4 bg-gray-50 border border-transparent rounded-xl text-sm font-medium focus:bg-white focus:border-gray-200 outline-none transition-all placeholder:text-gray-300"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] pl-1">
              Store Description
            </label>
            <textarea
              value={settings.description}
              onChange={(e) =>
                setSettings({ ...settings, description: e.target.value })
              }
              placeholder="Store description..."
              rows={4}
              className="w-full px-4 py-3 bg-gray-50 border border-transparent rounded-xl text-sm font-medium focus:bg-white focus:border-gray-200 outline-none transition-all placeholder:text-gray-300 resize-none"
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] pl-1">
              Announcement Bar
            </label>
            <input
              type="text"
              value={settings.announcement}
              onChange={(e) =>
                setSettings({ ...settings, announcement: e.target.value })
              }
              placeholder="Announcement text..."
              className="w-full h-12 px-4 bg-gray-50 border border-transparent rounded-xl text-sm font-medium focus:bg-white focus:border-gray-200 outline-none transition-all placeholder:text-gray-300"
            />
          </div>

          <div className="flex justify-end pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-10 py-3.5 bg-stone-800 text-white rounded-xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-black transition-all shadow-lg shadow-black/5 disabled:opacity-50 flex items-center gap-2"
            >
              {saving && <Loader2 className="animate-spin" size={14} />}
              Save Changes
            </button>
          </div>
        </form>
      </section>

      <section className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm space-y-8">
        <h3 className="text-lg font-bold text-gray-900 font-serif">
          Security & Access
        </h3>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 p-1">
          <div className="space-y-1">
            <p className="text-sm font-bold text-gray-900">
              Password Management
            </p>
            <p className="text-xs text-gray-400 max-w-md">
              Update your administrator password regularly to keep your account
              secure. A reset link will be sent to your registered email.
            </p>
          </div>
          <button
            onClick={handleResetPassword}
            disabled={resetting}
            className="whitespace-nowrap px-8 py-3 bg-stone-800 text-white rounded-xl text-xs font-bold hover:bg-black transition-all font-sans uppercase tracking-[0.1em] shadow-lg shadow-black/5 disabled:opacity-50 flex items-center gap-2"
          >
            {resetting && <Loader2 className="animate-spin" size={14} />}
            Send Reset Link
          </button>
        </div>
      </section>
    </div>
  );
}
