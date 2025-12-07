 // app/professors/page.js

"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link"; // 👈 جديد

function AccessDenied() {
  const router = useRouter();
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-slate-950 text-slate-100">
      <h1 className="text-2xl font-semibold text-red-400 mb-2">
        Access denied
      </h1>
      <p className="text-sm text-slate-300 mb-4">
        This page is available for professors only. Please log in with a
        professor account.
      </p>
      <button
        onClick={() => router.push("/login")}
        className="px-4 py-2 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-semibold"
      >
        Go to login
      </button>
    </main>
  );
}

export default function ProfessorsPage() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [error, setError] = useState("");
  const [statusLoadingId, setStatusLoadingId] = useState(null);
  const [rejectionReasons, setRejectionReasons] = useState({});

function renderMediaPreview(project) {
  const attachments = project.attachments || [];

  // دعم للنظام القديم
  if (attachments.length === 0 && project.attachmentUrl) {
    return (
      <div className="mt-2 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
        {project.attachmentType === "image" && (
          <img
            src={project.attachmentUrl}
            alt={project.title}
            className="w-full h-32 object-cover"
          />
        )}

        {project.attachmentType === "video" && (
          <video
            src={project.attachmentUrl}
            controls
            className="w-full h-32 object-cover"
          />
        )}

        {project.attachmentType === "file" && (
          <a
            href={project.attachmentUrl}
            target="_blank"
            className="block px-3 py-2 text-[11px] text-sky-400 underline"
          >
            Open attachment
          </a>
        )}
      </div>
    );
  }

  if (attachments.length === 0) return null;

  const first = attachments[0];
  const moreCount = attachments.length - 1;

  return (
    <div className="mt-2 relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
      {first.type === "image" && (
        <img
          src={first.url}
          alt={project.title}
          className="w-full h-32 object-cover"
        />
      )}

      {first.type === "video" && (
        <video
          src={first.url}
          controls
          className="w-full h-32 object-cover"
        />
      )}

      {first.type === "file" && (
        <div className="flex items-center justify-between px-3 py-2 text-[11px]">
          <span className="text-slate-300 truncate mr-2">
            📄 {first.url.split("/").pop()}
          </span>
          <a
            href={first.url}
            target="_blank"
            className="text-sky-400 underline whitespace-nowrap"
          >
            Open file
          </a>
        </div>
      )}

      {moreCount > 0 && (
        <div className="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-1 text-[10px] text-slate-100 border border-slate-700">
          +{moreCount} more file{moreCount > 1 ? "s" : ""}
        </div>
      )}
    </div>
  );
}


  // 1) اقرأ authUser من localStorage مرة واحدة
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const raw = localStorage.getItem("authUser");
      if (!raw) {
        setChecking(false);
        return;
      }

      const parsed = JSON.parse(raw);
      setUser(parsed); // هنا هتلاقي role = "professor"
    } catch (e) {
      console.error("Failed to read authUser from localStorage:", e);
    } finally {
      setChecking(false);
    }
  }, []);

  const isProfessor = !!user && user.role === "professor";

  // 2) حمّل المشاريع لما نعرف إننا دكتور
  useEffect(() => {
    if (!isProfessor) return;

    async function fetchProjects() {
      try {
        setLoadingProjects(true);
        const res = await fetch("/api/projects");
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error("Error loading projects:", e);
        setError("Failed to load projects.");
      } finally {
        setLoadingProjects(false);
      }
    }

    fetchProjects();
  }, [isProfessor]);

  async function updateProjectStatus(id, status) {
    try {
      setError("");
      setStatusLoadingId(id);

      const body = {
        id,
        status,
        rejectionReason:
          status === "REJECTED" ? rejectionReasons[id] || "" : null,
      };

      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to update project.");
        return;
      }

      setProjects((prev) =>
        prev.map((p) => (p.id === data.id ? { ...p, ...data } : p))
      );
    } catch (e) {
      console.error("Error updating project:", e);
      setError("Failed to update project.");
    } finally {
      setStatusLoadingId(null);
    }
  }

  function handleRejectionReasonChange(id, value) {
    setRejectionReasons((prev) => ({ ...prev, [id]: value }));
  }

  // حالة التشييك
  if (checking) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <p className="text-sm text-slate-400">Checking professor access...</p>
      </main>
    );
  }

  // لو مش دكتور → ممنوع
  if (!isProfessor) {
    return <AccessDenied />;
  }

  // ✅ هنا دكتور فعلاً، نعرض لوحة التحكم
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">Professor panel</h1>
          <p className="text-slate-300 text-sm">
            Welcome, {user?.name || "professor"} – review student projects and
            approve or reject them.
          </p>
        </header>

        {error && (
          <div className="rounded-md bg-red-900/40 border border-red-700 px-4 py-2 text-sm text-red-200">
            {error}
          </div>
        )}

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">Student projects</h2>

          {loadingProjects ? (
            <p className="text-slate-400 text-sm">Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="text-slate-400 text-sm">No projects found.</p>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="border border-slate-800 rounded-lg p-4 bg-slate-900/40 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm md:text-base">
                      {p.title}
                    </h3>
                    <span
                      className={`text-[10px] px-2 py-1 rounded-full border ${
                        p.status === "APPROVED"
                          ? "bg-emerald-500/10 border-emerald-500 text-emerald-300"
                          : p.status === "REJECTED"
                          ? "bg-rose-500/10 border-rose-500 text-rose-300"
                          : "bg-yellow-500/10 border-yellow-500 text-yellow-300"
                      }`}
                    >
                      {p.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-400">
                    {p.studentName} — {p.department}
                  </p>
                  <p className="text-sm text-slate-200">{p.description}</p>
                  <p className="text-xs text-slate-400">
                    Technologies: {p.technologies}
                  </p>

                  {/* لينك الديمو الخارجي لو موجود */}
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      className="text-xs text-emerald-400 underline"
                    >
                      View project link
                    </a>
                  )}
                  
                  {renderMediaPreview(p)}

                  {/* 👇👇 زر صفحة التفاصيل الكاملة داخل المنصة 👇👇 */}
                  <div className="mt-1">
                    <Link
                      href={`/projects/${p.id}`}
                      className="inline-flex text-xs text-sky-300 underline hover:text-sky-200"
                      target="_blank"
                    >
                      View full project →
                    </Link>
                  </div>

                  {p.status === "REJECTED" && p.rejectionReason && (
                    <p className="mt-2 text-xs text-rose-300">
                      <span className="font-semibold">Rejection reason:</span>{" "}
                      {p.rejectionReason}
                    </p>
                  )}

                  {/* سبب الرفض + أزرار الموافقة / الرفض */}
                  <div className="mt-3 space-y-2">
                    <textarea
                      placeholder="Explain why this project is rejected (optional)..."
                      className="w-full text-xs rounded-md bg-slate-950 border border-slate-700 px-2 py-1 text-slate-100"
                      rows={2}
                      value={rejectionReasons[p.id] || ""}
                      onChange={(e) =>
                        handleRejectionReasonChange(p.id, e.target.value)
                      }
                    />
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateProjectStatus(p.id, "APPROVED")}
                        disabled={statusLoadingId === p.id}
                        className="px-3 py-1 rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-xs font-semibold disabled:opacity-60"
                      >
                        {statusLoadingId === p.id ? "Saving..." : "Approve"}
                      </button>
                      <button
                        onClick={() => updateProjectStatus(p.id, "REJECTED")}
                        disabled={statusLoadingId === p.id}
                        className="px-3 py-1 rounded-md bg-rose-500 hover:bg-rose-400 text-slate-900 text-xs font-semibold disabled:opacity-60"
                      >
                        {statusLoadingId === p.id ? "Saving..." : "Reject"}
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
