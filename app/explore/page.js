 // app/explore/page.js
"use client";

import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";

const STATUS_COLORS = {
  PENDING: "bg-yellow-500/20 text-yellow-300 border border-yellow-500/40",
  APPROVED: "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40",
  REJECTED: "bg-rose-500/20 text-rose-300 border border-rose-500/40",
};

export default function ExplorePage() {
  const [projects, setProjects] = useState([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [likeLoadingId, setLikeLoadingId] = useState(null);
  const [likedProjects, setLikedProjects] = useState([]); // 👈 جديد


  // ---------- جلب المشاريع من الـ API ----------
  useEffect(() => {
    async function fetchProjects() {

      try {
        
        setLoading(true);
        const res = await fetch("/api/projects");
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      } 
      catch (err) {
        console.error("Error fetching projects:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);


// تحميل المشاريع اللي اتعملها لايك قبل كده من localStorage
useEffect(() => {
  if (typeof window === "undefined") return;

  const stored = localStorage.getItem("likedProjects");
  if (stored) {
    try {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        setLikedProjects(parsed);
      }
    } catch (e) {
      console.error("Invalid likedProjects in localStorage");
    }
  }
}, []);

// نطلع كل الأقسام الموجودة في المشاريع عشان نعمل منها فلاتر
const departmentOptions = useMemo(() => {
  const s = new Set();
  projects.forEach((p) => {
    if (p.department) s.add(p.department);
  });
  return Array.from(s);
}, [projects]);

const filteredProjects = projects.filter((p) => {
  // فلتر الحالة (APPROVED / PENDING / REJECTED)
  if (statusFilter !== "ALL") {
    if ((p.status || "").toUpperCase() !== statusFilter) return false;
  }

  // فلتر الـ Department
  if (departmentFilter !== "ALL") {
    if ((p.department || "") !== departmentFilter) return false;
  }

  // فلتر البحث بالكلمة
  if (searchTerm.trim()) {
    const q = searchTerm.toLowerCase();
    const haystack = [
      p.title,
      p.description,
      p.technologies,
      p.department,
      p.studentName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    if (!haystack.includes(q)) return false;
  }

  return true;
});

   

    // ---------- لايك المشروع ----------
async function handleLike(projectId) {
  // لو المشروع متعمله لايك قبل كده → نرجع
  if (likedProjects.includes(projectId)) {
    return;
  }

  try {
    setLikeLoadingId(projectId);

    const res = await fetch("/api/projects/like", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ projectId }),
    });

    if (!res.ok) {
      console.error("Failed to like project");
      return;
    }

    const updated = await res.json();

    // تحديث عدد اللايك بس بدون ما نخسر الصور
    setProjects((prev) =>
      prev.map((p) =>
        p.id === updated.id ? { ...p, likes: updated.likes } : p
      )
    );

    // حفظ إن المشروع ده متعمله لايك في localStorage
    const newList = [...likedProjects, projectId];
    setLikedProjects(newList);
    localStorage.setItem("likedProjects", JSON.stringify(newList));
  } catch (err) {
    console.error("Error liking project:", err);
  } finally {
    setLikeLoadingId(null);
  }
}


  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      {/* ---------- Hero Section ---------- */}
      <section className="relative overflow-hidden border-b border-slate-800/60 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
        {/* دوائر متحركة خفيفة في الخلفية */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-32 top-0 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl animate-pulse" />
          <div className="absolute right-0 -bottom-40 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl animate-pulse" />
        </div>

        <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 md:flex-row md:items-center md:py-16">
          {/* النص */}
          <div className="flex-1 space-y-6">
            <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
              Discover university projects
            </p>

            <h1 className="text-balance text-3xl font-semibold tracking-tight text-slate-50 sm:text-4xl lg:text-5xl">
              Explore the{" "}
              <span className="bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 bg-clip-text text-transparent">
                best student projects
              </span>{" "}
              in your university.
            </h1>

            <p className="max-w-xl text-sm text-slate-300/80 sm:text-base">
              Browse approved projects, check technologies used and connect
              with talented students for internships, collaboration or hiring.
            </p>

            <div className="flex flex-wrap gap-3">
              <Link
                href="/register-student"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2 text-sm font-medium text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
              >
                🎓 I&apos;m a student – Submit project
              </Link>
              <Link
                href="/professors"
                className="inline-flex items-center gap-2 rounded-full border border-slate-600 bg-slate-900/60 px-5 py-2 text-sm font-medium text-slate-100 transition hover:border-emerald-400/70 hover:text-emerald-200"
              >
                🧑‍🏫 Professors – Review projects
              </Link>
            </div>

            {/* Badges صغيرة */}
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-slate-400">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-900/70 px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Real projects from real students
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-700/60 bg-slate-900/70 px-3 py-1">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Filter by status & technologies
              </div>
            </div>
          </div>

          {/* صورة / موك أب بسيط */}
          <div className="flex-1">
            <div className="relative mx-auto max-w-md rounded-3xl border border-slate-700/70 bg-slate-900/60 p-4 shadow-2xl shadow-emerald-500/10 backdrop-blur">
              <div className="flex items-center justify-between border-b border-slate-700/70 pb-3">
                <div className="flex gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                </div>
                <span className="rounded-full bg-slate-800 px-2 py-0.5 text-[10px] uppercase tracking-wide text-slate-400">
                  Live preview
                </span>
              </div>

              <div className="mt-4 space-y-3">
                <div className="flex items-start justify-between gap-3 rounded-2xl bg-slate-800/80 p-3 shadow-sm shadow-slate-900/70">
                  <div>
                    <p className="text-xs font-medium text-slate-100">
                      Smart Campus Navigation
                    </p>
                    <p className="mt-1 text-[11px] text-slate-400">
                      AR + indoor positioning system for new students.
                    </p>
                    <div className="mt-2 flex flex-wrap gap-1">
                      <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] text-emerald-300">
                        React
                      </span>
                      <span className="rounded-full bg-slate-900/80 px-2 py-0.5 text-[10px] text-cyan-300">
                        Node.js
                      </span>
                    </div>
                  </div>
                  <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    APPROVED
                  </span>
                </div>

                <div className="flex items-center justify-between rounded-2xl border border-dashed border-slate-700/60 bg-slate-900/60 px-3 py-2 text-[11px] text-slate-400">
                  <span>+ 120 more projects live right now</span>
                  <span className="text-emerald-300">Explore →</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- فلاتر الحالة ---------- */}
     <section className="mx-auto mt-8 max-w-6xl px-4">
  <div className="flex flex-col gap-4">
    {/* العنوان */}
    <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h2 className="text-lg font-semibold text-slate-50">
          Explore projects
        </h2>
        <p className="text-xs text-slate-400">
          Search by title, technology, student name or department – and filter by status.
        </p>
      </div>

      {/* مربع البحث */}
      <div className="w-full sm:w-72">
        <input
          type="text"
          placeholder="Search projects..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full rounded-full border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-400"
        />
      </div>
    </div>

    {/* فلاتر الحالة + الأقسام */}
    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
      {/* أزرار الحالة زي ما كانت بس جوه div ده */}
<div className="flex flex-wrap gap-2 text-xs">
  {[
    { key: "ALL", label: "All" },
    { key: "APPROVED", label: "Approved" },
    // 🚫 شيلنا Pending / Rejected من الفلاتر العامة
  ].map((btn) => (
    <button
      key={btn.key}
      onClick={() => setStatusFilter(btn.key)}
      className={`rounded-full px-3 py-1 font-medium transition ${
        statusFilter === btn.key
          ? "bg-emerald-500 text-slate-950 shadow shadow-emerald-500/40"
          : "bg-slate-900 text-slate-200 hover:bg-slate-800"
      }`}
    >
      {btn.label}
    </button>
  ))}
</div>


      {/* فلاتر الأقسام */}
      <div className="flex flex-wrap gap-2 text-[11px]">
        <button
          onClick={() => setDepartmentFilter("ALL")}
          className={`rounded-full px-3 py-1 border transition ${
            departmentFilter === "ALL"
              ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
              : "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
          }`}
        >
          All departments
        </button>

        {departmentOptions.map((dep) => (
          <button
            key={dep}
            onClick={() => setDepartmentFilter(dep)}
            className={`rounded-full px-3 py-1 border transition ${
              departmentFilter === dep
                ? "border-emerald-500 bg-emerald-500/15 text-emerald-200"
                : "border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800"
            }`}
          >
            {dep}
          </button>
        ))}
      </div>
    </div>
  </div>
</section>

      

      {/* ---------- قائمة المشاريع ---------- */}
      <section className="mx-auto mt-6 max-w-6xl px-4">
        {loading ? (
          <div className="mt-10 flex justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-slate-800 bg-slate-900/60 p-8 text-center text-sm text-slate-300">
            No projects found for the selected filter.
          </div>
        ) : (
          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((p) => {
              const status = (p.status || "PENDING").toUpperCase();
              const statusClasses = STATUS_COLORS[status] || STATUS_COLORS.PENDING;
               const showStatusBadge = status === "APPROVED";



              return (
                <article
                  key={p.id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-slate-800/80 bg-slate-950/80 shadow-lg shadow-black/30 transition-transform duration-200 hover:-translate-y-1 hover:border-emerald-500/60 hover:shadow-emerald-500/20"
                ><div className="relative h-44 w-full overflow-hidden bg-slate-900">
  {(() => {
    const atts = p.attachments || [];

    // مفيش مرفقات
    if (!atts.length) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900">
          <div className="flex flex-col items-center gap-1 text-xs text-slate-400">
            <span className="text-xl">📁</span>
            <span>No media uploaded</span>
          </div>
        </div>
      );
    }

    // أول مرفق كـ Preview
    const first = atts[0];

    if (first.type === "image") {
      return (
        <Image
          src={first.url}
          alt={p.title || "Project image"}
          fill
          className="object-cover transition duration-300 group-hover:scale-105 group-hover:opacity-90"
        />
      );
    }

    if (first.type === "video") {
      return (
        <video
          src={first.url}
          className="h-full w-full object-cover opacity-90"
          muted
          loop
          autoPlay
        />
      );
    }

    // أي نوع تاني = ملف
    return (
      <div className="flex h-full w-full items-center justify-center bg-gradient-to-tr from-slate-900 via-slate-800 to-slate-900">
        <a
          href={first.url}
          target="_blank"
          className="flex flex-col items-center gap-1 text-xs text-sky-400 underline"
        >
          <span className="text-xl">📄</span>
          <span>Open attachment</span>
        </a>
      </div>
    );
  })()}
  {/* حالة المشروع - تظهر بس لو APPROVED */}
  {showStatusBadge && (
    <div className="pointer-events-none absolute left-3 top-3">
      <span
        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${statusClasses}`}
      >
        {status}
      </span>
    </div>
  )}

</div>

                  {/* محتوى الكرت */}
                  <div className="flex flex-1 flex-col gap-3 px-4 pb-4 pt-3">
                    <div className="space-y-1">
                      <h3 className="line-clamp-1 text-sm font-semibold text-slate-50 group-hover:text-emerald-300">
                        {p.title}
                      </h3>
                      <p className="line-clamp-2 text-xs text-slate-400">
                        {p.description}
                      </p>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-400">
                      {p.department && (
                        <span className="rounded-full bg-slate-900/80 px-2 py-0.5">
                          🎓 {p.department}
                        </span>
                      )}
                      {p.technologies && (
                        <span className="rounded-full bg-slate-900/80 px-2 py-0.5">
                          🧩 {p.technologies}
                        </span>
                      )}
                      {p.studentName && (
                        <span className="rounded-full bg-slate-900/80 px-2 py-0.5">
                          👤 {p.studentName}
                        </span>
                      )}
                    </div>

                    {/* أزرار التفاعل + لينك التفاصيل */}
                    <div className="mt-2 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleLike(p.id)}
                         disabled={likeLoadingId === p.id || likedProjects.includes(p.id)}

                         className={`inline-flex items-center gap-1 rounded-full border border-emerald-500/40 px-2 py-1 transition ${
  likeLoadingId === p.id
    ? "bg-emerald-500/20 text-emerald-300 cursor-wait"
    : likedProjects.includes(p.id)
    ? "bg-emerald-500/20 text-emerald-300 cursor-not-allowed"
    : "bg-slate-900/70 text-emerald-300 hover:bg-emerald-500/20"
}`}

                        >
                          <span>{likeLoadingId === p.id ? "💚" : "💚"}</span>
                          <span>{p.likes ?? 0}</span>
                        </button>

                        <div className="inline-flex items-center gap-1 rounded-full bg-slate-900/80 px-2 py-1 text-slate-300">
                          <span>💬</span>
                          <span>{p.commentsCount ?? p._count?.comments ?? 0}</span>
                        </div>
                      </div>

                      <Link
                        href={`/projects/${p.id}`}
                        className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-3 py-1 font-medium text-slate-950 transition hover:bg-emerald-400"
                      >
                        View project
                        <span>↗</span>
                      </Link>
                    </div>
                  </div>
                </article>
            );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
