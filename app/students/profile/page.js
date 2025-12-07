 "use client";

import { useEffect, useState } from "react";

export default function StudentProfilePage() {
  const [user, setUser] = useState(null);
  const [projects, setProjects] = useState([]);
  const [loadingUser, setLoadingUser] = useState(true);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // نقرأ بيانات المستخدم من localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const stored = localStorage.getItem("authUser");
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed.role === "student") {
            setUser(parsed);
          }
        } catch (e) {
          console.error(e);
        }
      }
      setLoadingUser(false);
    }
  }, []);

  // نجيب مشاريع الطالب لما نعرف اسمه
  useEffect(() => {
    async function fetchProjects() {
      if (!user) {
        setLoadingProjects(false);
        return;
      }

      try {
        const res = await fetch(
          `/api/projects?studentName=${encodeURIComponent(user.name)}`
        );
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingProjects(false);
      }
    }

    fetchProjects();
  }, [user]);

  if (loadingUser) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <p className="text-slate-400 text-sm">Loading...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-2xl font-bold">Student profile</h1>
          <p className="text-sm text-slate-400">
            You must be logged in as a student to view your profile.
          </p>
          <a
            href="/login"
            className="inline-flex items-center justify-center rounded-md bg-emerald-500 text-slate-950 text-sm font-semibold px-4 py-2"
          >
            Go to login
          </a>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <header className="space-y-1">
          <h1 className="text-3xl font-bold">{user.name}&apos;s profile</h1>
          <p className="text-sm text-slate-400">
            Username: {user.username}{" "}
            {user.email && <> · {user.email}</>}
          </p>
          <div className="flex gap-2 mt-2">
            <a
              href="/students"
              className="text-xs text-emerald-400 underline"
            >
              Back to student projects
            </a>
          </div>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold">My projects</h2>

          {loadingProjects ? (
            <p className="text-slate-400 text-sm">Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="text-slate-400 text-sm">
              You haven&apos;t submitted any projects yet.
            </p>
          ) : (
            <div className="space-y-3">
              {projects.map((p) => (
                <article
                  key={p.id}
                  className="border border-slate-800 rounded-lg p-4 bg-slate-900/40"
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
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
                  <p className="text-xs text-slate-400 mb-1">
                    {p.department}
                  </p>
                  <p className="text-sm text-slate-200 mb-1">
                    {p.description}
                  </p>
                  <p className="text-xs text-slate-400 mb-1">
                    Technologies: {p.technologies}
                  </p>
                  {p.link && (
                    <a
                      href={p.link}
                      target="_blank"
                      className="text-xs text-emerald-400 underline"
                    >
                      View project
                    </a>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
