 // app/login/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // بس علشان نعرض رسالة فوق: إنت حالياً داخل بحساب مين
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem("authUser");
      if (stored) {
        const parsed = JSON.parse(stored);
        setCurrentUser(parsed);
      }
    } catch (e) {
      console.error("Error reading authUser:", e);
    }
    // ✅ لاحظ: مفيش router.push هنا خالص
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError("");
  }

async function handleSubmit(e) {
  e.preventDefault();
  setError("");
  setLoading(true);

  try {
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      setError(data.error || "Failed to login");
      return;
    }

    // ✅ نكتب الـ authUser الجديد فوق القديم
    if (typeof window !== "undefined") {
      localStorage.setItem("authUser", JSON.stringify(data));
      // 🟢 أهم سطرين: نبلغ الـ Navbar إن في تغيير حصل
      window.dispatchEvent(new Event("auth-changed"));
    }

    // تحويل حسب الدور
    if (data.role === "professor") {
      router.push("/professors");
    } else if (data.role === "student") {
      router.push("/students");
    } else {
      router.push("/");
    }
  } catch (err) {
    console.error(err);
    setError("Something went wrong while logging in");
  } finally {
    setLoading(false);
  }
}



  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-slate-900/70 p-6 shadow-lg">
        <h1 className="text-2xl font-bold mb-4 text-center">Login</h1>

        {currentUser && (
          <p className="text-xs text-slate-400 mb-4 text-center">
            You are currently logged in as{" "}
            <span className="font-semibold text-emerald-300">
              {currentUser.username}
            </span>{" "}
            ({currentUser.role}). Logging in again will switch to another
            account.
          </p>
        )}

        {error && (
          <div className="mb-3 rounded-md bg-red-950 border border-red-700 px-3 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm mb-1">Username</label>
            <input
              name="username"
              value={form.username}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-sm mb-1">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 inline-flex items-center justify-center rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-semibold px-4 py-2 disabled:opacity-60"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </main>
  );
}
