"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegisterStudentPage() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    username: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await fetch("/api/auth/register-student", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        setMessage(data.error || "Failed to register student");
        return;
      }

      setMessage("Student registered successfully ✅");

      // نفرّغ الفورم
      setForm({
        name: "",
        email: "",
        username: "",
        password: "",
      });
    } catch (err) {
      console.error(err);
      setMessage("Network error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
      <div className="w-full max-w-md bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
        {/* Tabs فوق: طالب / دكتور */}
        <div className="flex items-center justify-center gap-2 mb-2">
          <button className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500 text-slate-950">
            I&apos;m a student
          </button>
          <Link
            href="/register-professor"
            className="px-3 py-1 rounded-full text-xs border border-slate-600 text-slate-200 hover:border-emerald-400 hover:text-emerald-200"
          >
            I&apos;m a professor
          </Link>
        </div>

        <h1 className="text-2xl font-bold text-center">
          Student Registration
        </h1>
        <p className="text-xs text-slate-400 text-center">
          Create a student account to submit and manage your projects.
        </p>

        {message && (
          <p className="text-xs text-center px-3 py-2 rounded-md border border-slate-700 bg-slate-900">
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-3 text-sm">
          <div>
            <label className="block mb-1 text-slate-300">Full name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-slate-300">
              Email (optional)
            </label>
            <input
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
            />
          </div>

          <div>
            <label className="block mb-1 text-slate-300">Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-slate-300">Password</label>
            <input
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 outline-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2 rounded-md bg-emerald-500 text-slate-950 font-semibold text-sm hover:bg-emerald-400 disabled:opacity-60"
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
