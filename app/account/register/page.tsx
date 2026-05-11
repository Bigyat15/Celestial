"use client";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function Register() {
  const router = useRouter();

  const [register, setRegister] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
    phone: "",
    address: "",
    dob: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setRegister((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const formSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(register),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration Failed!!");
        return;
      }

      router.push("/account/login");
    } catch {
      setError("Something went wrong!!!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <form
        onSubmit={formSubmit}
        className="bg-stone-100 text-gray-700 flex flex-col lg:flex-row min-h-screen overflow-hidden p-2"
      >
        <div className="w-full lg:w-1/2 h-80 sm:h-96 md:h-[500px] lg:h-auto relative">
          <img
            src="https://i.pinimg.com/736x/3c/2d/5b/3c2d5bacd062f5c8a4f44f7830538f53.jpg"
            alt="image"
            className="w-full h-full object-cover shadow-2xl"
          />
        </div>
        <div className="p-8 md:p-12 lg:p-20 w-full lg:w-1/2 flex flex-col items-center justify-center shadow-xl bg-white">
          <h1 className="text-4xl mb-3">Create Account</h1>
          {error && <p className="text-red-600 mb-10">{error}</p>}
          <div className="w-full max-w-md">
            <input
              type="text"
              name="firstName"
              value={register.firstName}
              onChange={handleChange}
              placeholder="First Name"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
          </div>
          <div className="w-full max-w-md">
            <input
              type="text"
              name="lastName"
              value={register.lastName}
              onChange={handleChange}
              placeholder="Last Name"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
          </div>

          <div className="w-full max-w-md">
            <input
              type="email"
              name="email"
              value={register.email}
              onChange={handleChange}
              placeholder="Email"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
          </div>
          <div className="w-full max-w-md relative group">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              id="Password"
              value={register.password}
              onChange={handleChange}
              placeholder="Password"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-3 text-stone-300 hover:text-stone-500 transition-colors"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          <div className="w-full max-w-md">
            <input
              type="text"
              name="phone"
              value={register.phone}
              onChange={handleChange}
              placeholder="Phone Number"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
          </div>
          <div className="w-full max-w-md">
            <input
              type="date"
              name="dob"
              value={register.dob}
              onChange={handleChange}
              placeholder="Date of Birth"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
          </div>
          <div className="w-full max-w-md">
            <input
              type="text"
              name="address"
              value={register.address}
              onChange={handleChange}
              placeholder="Address"
              className="w-full h-11 bg-stone-50 border border-stone-200 text-lg rounded-xl px-4 mb-4 focus:outline-none focus:ring-2 focus:ring-stone-400 font-light transition-all"
            />
          </div>

          <div className="mt-8 mb-6 w-full max-w-md">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-stone-600 text-white rounded-xl font-bold uppercase tracking-widest hover:bg-stone-400 duration-300 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer shadow-lg shadow-stone-200"
            >
              {loading ? "Registering..." : "Register"}
            </button>
          </div>
          <div className="text-center text-sm text-gray-600  mb-10">
            <p>
              Already have an account?
              <a
                href="/account/login"
                className="underline underline-offset-4"
              >
                Sign In!
              </a>
            </p>
          </div>
        </div>
      </form>
    </>
  );
}
