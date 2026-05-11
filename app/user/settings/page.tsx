"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Loader2,
  AlertCircle,
  CheckCircle2,
  X,
  Info,
  Lock,
  Shield,
  Trash2,
} from "lucide-react";
import UserDashboardNav from "@/components/user-dashboard/UserDashboardNav";

interface UserData {
  id: number;
  name: string | null;
  email: string;
  phone: string | null;
  dob: string | null;
  image: string | null;
}

export default function SettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [user, setUser] = useState<UserData | null>(null);

  const [profileForm, setProfileForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    image: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [preferences, setPreferences] = useState({
    emailNotifications: true,
    publicProfile: false,
  });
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
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/user/profile");
      if (res.ok) {
        const data = await res.json();
        setUser(data);

        const names = (data.name || "").split(" ");
        setProfileForm({
          firstName: names[0] || "",
          lastName: names.slice(1).join(" ") || "",
          email: data.email || "",
          phone: data.phone || "",
          dob: data.dob ? new Date(data.dob).toISOString().split("T")[0] : "",
          image: data.image || "",
        });
      } else if (res.status === 401) {
        window.location.href = "/account/login";
      }
    } catch (error) {
      console.error("Fetch profile error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileForm({ ...profileForm, image: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/user/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${profileForm.firstName} ${profileForm.lastName}`.trim(),
          email: profileForm.email,
          phone: profileForm.phone,
          dob: profileForm.dob,
          image: profileForm.image,
        }),
      });

      if (res.ok) {
        setModal({
          isOpen: true,
          title: "Profile Updated",
          message: "Your personal information has been successfully saved.",
          type: "success",
        });
      } else {
        const data = await res.json();
        setModal({
          isOpen: true,
          title: "Update Failed",
          message: data.message || "Something went wrong while saving.",
          type: "error",
        });
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Error",
        message: "A server error occurred. Please try again later.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setModal({
        isOpen: true,
        title: "Mismatch",
        message: "New passwords do not match. Please verify and try again.",
        type: "error",
      });
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/user/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        }),
      });

      if (res.ok) {
        setModal({
          isOpen: true,
          title: "Password Updated",
          message: "Your security credentials have been successfully updated.",
          type: "success",
        });
        setPasswordForm({
          currentPassword: "",
          newPassword: "",
          confirmPassword: "",
        });
      } else {
        const data = await res.json();
        setModal({
          isOpen: true,
          title: "Security Alert",
          message: data.message || "Failed to update password.",
          type: "error",
        });
      }
    } catch (error) {
      setModal({
        isOpen: true,
        title: "Error",
        message: "A security error occurred. Please try again.",
        type: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = () => {
    setModal({
      isOpen: true,
      title: "Delete Account?",
      message:
        "This action is permanent and will remove all your orders, wishlist, and profile data from our system.",
      type: "confirm",
      onConfirm: async () => {
        setModal((prev) => ({ ...prev, isOpen: false }));
        try {
          const res = await fetch("/api/user/profile", { method: "DELETE" });
          if (res.ok) {
            window.location.href = "/";
          } else {
            setModal({
              isOpen: true,
              title: "Error",
              message: "Could not delete account. Please contact support.",
              type: "error",
            });
          }
        } catch (error) {
          setModal({
            isOpen: true,
            title: "Error",
            message: "A server error occurred during account deletion.",
            type: "error",
          });
        }
      },
    });
  };
  const togglePreference = async (key: "emailNotifications" | "publicProfile") => {
    if (key === "publicProfile") return; // Keeps static as requested

    const newValue = !preferences[key];
    setPreferences({ ...preferences, [key]: newValue });

    // Show feedback
    setModal({
      isOpen: true,
      title: newValue ? "Notifications Enabled" : "Notifications Disabled",
      message: newValue 
        ? "You will now receive updates on your order status." 
        : "You have successfully unsubscribed from email updates.",
      type: "success",
    });
  };
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafaf9]">
        <Loader2 className="animate-spin text-[#7a6a5d]" size={40} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] px-6 py-8 lg:px-24">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row gap-12">
        <UserDashboardNav />

        <main className="flex-grow space-y-8">
          <div className="mb-4">
            <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-gray-400 mb-2 font-medium">
              <span>Account</span>
            </div>
            <h1 className="text-5xl font-serif italic text-gray-800">
              Settings
            </h1>
          </div>

          <div className="bg-white p-10 shadow-sm border border-gray-50/50">
            <div className="flex justify-between items-baseline mb-8">
              <div>
                <h2 className="text-2xl font-serif text-gray-800 mb-2">
                  Profile Information
                </h2>
                <p className="text-base text-gray-400 font-medium">
                  Update your personal details here.
                </p>
              </div>
              <Shield className="text-gray-100" size={32} />
            </div>

            <form onSubmit={handleProfileUpdate} className="space-y-8">
              <div className="flex flex-col items-center sm:flex-row gap-8 pb-8 border-b border-gray-50/50">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white shadow-xl bg-gray-50 flex items-center justify-center">
                    {profileForm.image ? (
                      <img
                        src={profileForm.image}
                        alt="Profile"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-3xl font-serif italic text-[#7a6a5d]/30">
                        {profileForm.firstName.charAt(0) || "U"}
                      </div>
                    )}
                  </div>
                  <label className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                    <span className="text-white text-sm uppercase tracking-widest font-bold">
                      Change
                    </span>
                  </label>
                </div>
                <div className="text-center sm:text-left space-y-2">
                  <h4 className="text-lg font-serif italic text-gray-800">
                    Profile Picture
                  </h4>
                  <p className="text-sm text-gray-400 max-w-[200px] leading-relaxed">
                    PNG, JPG or GIF. Max 2MB recommended for best performance.
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .querySelector('input[type="file"]')
                        ?.dispatchEvent(new MouseEvent("click"))
                    }
                    className="text-sm uppercase tracking-widest text-[#7a6a5d] font-bold hover:text-[#6a5a4d] transition-colors"
                  >
                    Upload New Image
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                    First Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.firstName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        firstName: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                    Last Name
                  </label>
                  <input
                    type="text"
                    value={profileForm.lastName}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        lastName: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                  Email Address
                </label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                  className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30 font-medium"
                  required
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileForm.phone}
                    onChange={(e) =>
                      setProfileForm({ ...profileForm, phone: e.target.value })
                    }
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30"
                  />
                </div>
                <div className="relative">
                  <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                    Date of Birth
                  </label>
                  <div className="relative flex items-center">
                    <input
                      type="date"
                      value={profileForm.dob}
                      onChange={(e) =>
                        setProfileForm({ ...profileForm, dob: e.target.value })
                      }
                      className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30 appearance-none"
                    />
                    <Calendar
                      size={14}
                      className="absolute right-4 text-gray-300 pointer-events-none"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-12 py-4 bg-[#7a6a5d] text-sm uppercase tracking-widest text-white hover:bg-[#6a5a4d] transition-all disabled:opacity-50 shadow-lg shadow-[#7a6a5d]/10 font-bold active:scale-95"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white p-10 shadow-sm relative overflow-hidden border border-gray-50/50">
            <div className="mb-8 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-serif text-gray-800 mb-2">
                  Security
                </h2>
                <p className="text-base text-gray-400 font-medium">
                  Manage your password and security preferences.
                </p>
              </div>
              <Lock className="text-gray-50" size={40} />
            </div>

            <form
              onSubmit={handlePasswordUpdate}
              className="space-y-8 max-w-md"
            >
              <div>
                <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                  Current Password
                </label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) =>
                    setPasswordForm({
                      ...passwordForm,
                      currentPassword: e.target.value,
                    })
                  }
                  placeholder="••••••••"
                  className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30"
                  required
                />
              </div>
              <div className="grid grid-cols-1 gap-8">
                <div>
                  <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.newPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        newPassword: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm uppercase tracking-widest text-gray-400 mb-3 font-bold">
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordForm.confirmPassword}
                    onChange={(e) =>
                      setPasswordForm({
                        ...passwordForm,
                        confirmPassword: e.target.value,
                      })
                    }
                    className="w-full px-4 py-3 text-base text-gray-800 border border-gray-100 outline-none focus:border-gray-300 transition-all bg-transparent focus:bg-gray-50/30"
                    required
                  />
                </div>
              </div>
              <div className="pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="px-8 py-4 border border-gray-200 text-sm uppercase tracking-widest text-gray-600 hover:bg-gray-50 transition-all active:scale-95 font-bold disabled:opacity-50"
                >
                  {saving ? "Processing..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>

          <div className="bg-white p-10 shadow-sm border border-gray-50/50">
            <div className="mb-8 flex justify-between items-start">
              <div>
                <h2 className="text-2xl font-serif text-gray-800 mb-2">
                  Preferences
                </h2>
                <p className="text-base text-gray-400 font-medium">
                  Control how you want to be notified.
                </p>
              </div>
              <Info className="text-gray-50" size={40} />
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between pb-6 border-b border-gray-50/50">
                <div>
                  <h4 className="text-base font-medium text-gray-800 mb-1">
                    Email Notifications
                  </h4>
                  <p className="text-sm text-gray-400">
                    Receive updates on order status and exclusive offers.
                  </p>
                </div>
                <button 
                  onClick={() => togglePreference("emailNotifications")}
                  className={`w-10 h-5 rounded-full relative transition-all focus:outline-none flex flex-shrink-0 items-center ${preferences.emailNotifications ? 'bg-[#7a6a5d]' : 'bg-gray-200'}`}
                >
                  <div className={`w-3.5 h-3.5 bg-white rounded-full absolute shadow-sm transition-all duration-300 ${preferences.emailNotifications ? 'right-1' : 'left-1'}`}></div>
                </button>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-base font-medium text-gray-800 mb-1">
                    Public Profile
                  </h4>
                  <p className="text-sm text-gray-400">
                    Allow others to see your wishlist and reviews.
                  </p>
                </div>
                <button 
                  className={`w-10 h-5 rounded-full relative transition-all focus:outline-none flex flex-shrink-0 items-center bg-gray-100 cursor-not-allowed`}
                >
                  <div className={`w-3.5 h-3.5 bg-white rounded-full absolute left-1 shadow-sm transition-all`}></div>
                </button>
              </div>
            </div>
          </div>

          <div className="bg-rose-50/20 p-10 border border-rose-100/50 relative overflow-hidden group shadow-lg">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-rose-50 rounded-2xl text-rose-500">
                  <Trash2 size={24} />
                </div>
                <div>
                  <h2 className="text-xl font-serif text-rose-400 mb-2 italic">
                    Danger Zone
                  </h2>
                  <p className="text-base text-rose-600/60 font-medium">
                    Once you delete your account, there is no going back. All
                    data will be wiped.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDeleteAccount}
                className="px-8 py-4 bg-white border border-rose-100 text-sm uppercase tracking-widest text-rose-300 hover:bg-rose-400 hover:text-white transition-all duration-300 flex-shrink-0 font-bold active:scale-95 shadow-sm cursor-pointer"
              >
                Permanent Delete
              </button>
            </div>
          </div>
        </main>
      </div>

      {modal.isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
            onClick={() => setModal((prev) => ({ ...prev, isOpen: false }))}
          ></div>
          <div
            className={`relative bg-white rounded-[40px] shadow-2xl w-full max-w-sm overflow-hidden transform transition-all animate-in fade-in zoom-in duration-500 border border-gray-100/50`}
          >
            <div className="p-10">
              <div className="flex justify-center mb-8">
                <div
                  className={`w-20 h-20 rounded-full flex items-center justify-center ${
                    modal.type === "confirm"
                      ? "bg-amber-50 text-amber-500"
                      : modal.type === "success"
                        ? "bg-emerald-50 text-emerald-500"
                        : modal.type === "error"
                          ? "bg-rose-50 text-rose-500"
                          : "bg-blue-50 text-blue-500"
                  } shadow-inner animate-pulse duration-[3s]`}
                >
                  {modal.type === "confirm" && <AlertCircle size={40} />}
                  {modal.type === "success" && <CheckCircle2 size={40} />}
                  {modal.type === "error" && <X size={40} />}
                  {modal.type === "info" && <Info size={40} />}
                </div>
              </div>

              <div className="text-center space-y-3">
                <h3 className="text-3xl font-bold text-gray-900 font-serif italic tracking-tight">
                  {modal.title}
                </h3>
                <p className="text-sm text-gray-400 leading-relaxed font-medium px-2 italic">
                  {modal.message}
                </p>
              </div>

              <div className="mt-10 flex flex-col gap-3">
                {modal.type === "confirm" ? (
                  <>
                    <button
                      onClick={modal.onConfirm}
                      className="w-full py-5 bg-[#1a1a1a] text-white rounded-[20px] text-sm font-bold uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl shadow-black/20 transform hover:scale-[1.02] active:scale-[0.98]"
                    >
                      Confirm Action
                    </button>
                    <button
                      onClick={() =>
                        setModal((prev) => ({ ...prev, isOpen: false }))
                      }
                      className="w-full py-5 bg-gray-50 text-gray-400 rounded-[20px] text-sm font-bold uppercase tracking-[0.2em] hover:bg-gray-100 transition-all border border-gray-100 font-serif"
                    >
                      Withdraw
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() =>
                      setModal((prev) => ({ ...prev, isOpen: false }))
                    }
                    className="w-full py-5 bg-stone-600 text-white rounded-[20px] text-sm font-bold uppercase  hover:bg-stone-700 transition-all shadow-xl shadow-black/20 transform active:scale-95 cursor-pointer"
                  >
                    Return
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
