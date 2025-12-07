// app/components/MainNavbar.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/", label: "Home" },
  { href: "/students", label: "Students" },
  { href: "/professors", label: "Professors" },
  { href: "/explore", label: "Explore" },
  { href: "/profile", label: "Profile" },
];

export default function MainNavbar() {
  const router = useRouter();
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // دالة واحدة نستخدمها في أول تحميل ووقت ما يحصل auth-changed
    function syncUserFromStorage() {
      try {
        const raw = localStorage.getItem("authUser");
        if (raw) {
          setUser(JSON.parse(raw));
        } else {
          setUser(null);
        }
      } catch {
        setUser(null);
      }
    }

    // أول مرة يركّب فيها الـ Navbar
    syncUserFromStorage();

    // نسمع لأي تغيير في auth
    window.addEventListener("auth-changed", syncUserFromStorage);
    // ولو فتحت الموقع في تاب تانية وغيّرت الـ localStorage
    window.addEventListener("storage", syncUserFromStorage);

    return () => {
      window.removeEventListener("auth-changed", syncUserFromStorage);
      window.removeEventListener("storage", syncUserFromStorage);
    };
  }, []);

  function handleLogout() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("authUser");
      // نخلي كل اللي سامع التغيير يحدّث نفسه
      window.dispatchEvent(new Event("auth-changed"));
    }
    setUser(null);
    router.push("/login");
  }

  return (
    <div className="flex-1 flex items-center justify-between gap-6">
      {/* Links */}
      <nav className="flex items-center gap-4 text-xs sm:text-sm">
        {navItems.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="px-1 py-1 text-slate-300 hover:text-emerald-300 transition"
          >
            {item.label}
          </a>
        ))}
      </nav>

      {/* يمين النافبار */}
      <div className="flex items-center gap-3 text-xs">
        {user ? (
          <>
            <span className="hidden sm:inline text-slate-300">
              Welcome{" "}
              <span className="text-emerald-300 font-semibold">
                {user.username || user.name}
              </span>
            </span>
            <button
              onClick={handleLogout}
              className="px-4 py-1 rounded-full border border-slate-500 bg-slate-900 text-slate-100 hover:bg-slate-800 hover:border-emerald-400 transition"
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <a
              href="/login"
              className="px-4 py-1 rounded-full border border-slate-600 bg-slate-900 text-slate-100 hover:bg-slate-800 transition"
            >
              Login
            </a>
            <a
              href="/register-student"
              className="px-4 py-1 rounded-full bg-emerald-500 text-slate-950 font-semibold hover:bg-emerald-400 transition"
            >
              Create account
            </a>
          </>
        )}
      </div>
    </div>
  );
}
