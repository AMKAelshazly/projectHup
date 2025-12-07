"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; // 👈 جديد

export default function ProfessorRegisterPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function handleChange(e) {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register-professor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to register professor");
        return;
      }

      // نخزن بيانات الدكتور في localStorage علشان يبقى Logged in
     if (typeof window !== "undefined") {
  const userData = {
    id: data.id,
    name: data.name,
    email: data.email,
    username: data.username,
    role: "professor",
  };
  localStorage.setItem("authUser", JSON.stringify(userData));

  // 👈 ده السطر المهم علشان الـ Navbar يتحدّث فورًا
  window.dispatchEvent(new Event("authUserChanged"));
}


      setSuccess("Professor registered successfully ✅");

      // بعد ثانيتين نوديه على صفحة البروفيسور
      setTimeout(() => {
        router.push("/professors");
      }, 1500);
    } catch (err) {
      console.error(err);
      setError("Unexpected error while registering professor");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-slate-900/70 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-5">
        {/* 🔁 سويتش نوع الحساب */}
        <div className="flex items-center justify-center gap-2 text-xs mb-1">
          <Link
            href="/register-student"
            className="px-3 py-1 rounded-full border border-slate-600 text-slate-300 hover:border-emerald-400 hover:text-emerald-200 transition"
          >
            I&apos;m a student
          </Link>
          <button className="px-3 py-1 rounded-full bg-sky-500 text-slate-950 font-semibold">
            I&apos;m a professor
          </button>
        </div>

        <header className="space-y-1">
          <h1 className="text-2xl font-bold text-center">
            Professor Registration
          </h1>
          <p className="text-xs text-slate-400 text-center">
            Create a professor account to review and evaluate student projects.
          </p>
        </header>

        {error && (
          <p className="text-xs text-red-300 bg-red-950/40 border border-red-800 rounded-md px-3 py-2">
            {error}
          </p>
        )}

        {success && (
          <p className="text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-700 rounded-md px-3 py-2">
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Full name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              University email
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-emerald-500"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-semibold px-4 py-2 disabled:opacity-60"
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <p className="text-[11px] text-slate-500 text-center">
          Already have an account?{" "}
          <a href="/login" className="text-emerald-400 underline">
            Go to login
          </a>
        </p>
      </div>
    </main>
  );
}
