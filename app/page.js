 // app/page.js

"use client";

import { useEffect, useState } from "react";

export default function HomePage() {
  const [topProjects, setTopProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadTop() {
      try {
        // حالياً لسه بنجيب APPROVED بس (إنت قولت مش هتغيّر الخطوة دي)
        const res = await fetch("/api/projects?status=APPROVED");
        const data = await res.json();

        if (Array.isArray(data)) {
          const sorted = [...data]
            .sort((a, b) => (b.likes || 0) - (a.likes || 0))
            .slice(0, 3);
          setTopProjects(sorted);
        } else {
          setTopProjects([]);
        }
      } catch (e) {
        console.error(e);
        setTopProjects([]);
      } finally {
        setLoading(false);
      }
    }

    loadTop();
  }, []);

  // 🖼 Preview للميديا في كروت الهوم
  function renderMediaPreview(project) {
    const attachments = project.attachments || [];

    // دعم للنظام القديم (attachmentUrl + attachmentType)
    if (attachments.length === 0 && project.attachmentUrl) {
      return (
        <div className="mb-3 overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
          {project.attachmentType === "image" && (
            <img
              src={project.attachmentUrl}
              alt={project.title}
              className="h-32 w-full object-cover"
            />
          )}

          {project.attachmentType === "video" && (
            <video
              src={project.attachmentUrl}
              controls
              className="h-32 w-full object-cover"
            />
          )}

          {project.attachmentType === "file" && (
            <div className="flex items-center justify-between px-3 py-2 text-[11px]">
              <span className="truncate text-slate-300 mr-2">
                📄 {project.attachmentUrl.split("/").pop()}
              </span>
              <a
                href={project.attachmentUrl}
                target="_blank"
                className="whitespace-nowrap text-sky-400 underline"
              >
                Open file
              </a>
            </div>
          )}
        </div>
      );
    }

    if (attachments.length === 0) return null;

    const first = attachments[0];
    const moreCount = attachments.length - 1;

    return (
      <div className="mb-3 relative overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
        {first.type === "image" && (
          <img
            src={first.url}
            alt={project.title}
            className="h-32 w-full object-cover"
          />
        )}

        {first.type === "video" && (
          <video
            src={first.url}
            controls
            className="h-32 w-full object-cover"
          />
        )}

        {first.type === "file" && (
          <div className="flex items-center justify-between px-3 py-2 text-[11px]">
            <span className="truncate text-slate-300 mr-2">
              📄 {first.url.split("/").pop()}
            </span>
            <a
              href={first.url}
              target="_blank"
              className="whitespace-nowrap text-sky-400 underline"
            >
              Open file
            </a>
          </div>
        )}

        {moreCount > 0 && (
          <div className="absolute right-2 bottom-2 rounded-full border border-slate-700 bg-black/70 px-2 py-1 text-[10px] text-slate-100">
            +{moreCount} more file{moreCount > 1 ? "s" : ""}
          </div>
        )}
      </div>
    );
  }

  return (
    <main className="min-h-screen text-slate-100">
      <div className="max-w-6xl mx-auto px-4 py-10 md:py-16 space-y-12">
        {/* HERO */}
        <section className="grid md:grid-cols-2 gap-8 items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-slate-900/60 px-3 py-1 text-[11px] text-emerald-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              projectHup · university project platform
            </span>

            <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight">
              Turn{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-sky-400 to-violet-400">
                student projects
              </span>{" "}
              into real opportunities.
            </h1>

            <p className="text-sm md:text-base text-slate-300 max-w-xl">
              projectHup keeps academic projects alive after each semester.
              Students showcase their work, professors evaluate in one place,
              and companies discover real talent through real projects.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <a
                href="/students"
                className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                I am a Student
              </a>
              <a
                href="/professors"
                className="inline-flex items-center justify-center rounded-full border border-sky-500/60 bg-slate-950 px-4 py-2 text-sm font-semibold text-sky-300 hover:bg-slate-900 transition"
              >
                I am a Professor
              </a>
              <a
                href="/explore"
                className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm font-semibold text-slate-200 hover:bg-slate-800 transition"
              >
                I am a Company
              </a>
            </div>

            <div className="flex flex-wrap gap-6 pt-3 text-xs text-slate-400">
              <div>
                <p className="font-semibold text-slate-100 text-sm">
                  Centralized evaluation
                </p>
                <p>Professors review and approve projects in one panel.</p>
              </div>
              <div>
                <p className="font-semibold text-slate-100 text-sm">
                  Direct student contact
                </p>
                <p>Companies can reach students via email, phone, or LinkedIn.</p>
              </div>
            </div>
          </div>

          {/* صورة المنصة */}
          <div className="relative">
            <div className="relative mx-auto h-64 w-full max-w-sm rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-r from-emerald-500 via-sky-500 to-violet-500 blur-lg opacity-70 animate-[pulse_3s_ease-in-out_infinite]" />

              <div className="relative h-full p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="h-6 w-6 rounded-lg bg-gradient-to-br from-emerald-400 via-sky-400 to-violet-500 flex items-center justify-center text-[10px] font-bold text-slate-950">
                      pH
                    </div>
                    <div className="leading-tight">
                      <p className="text-[11px] font-semibold">
                        <span className="text-emerald-300">project</span>
                        <span className="text-sky-300">Hup</span>
                      </p>
                      <p className="text-[10px] text-slate-500">
                        Live project preview
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] px-2 py-1 rounded-full border border-emerald-400/50 bg-emerald-500/10 text-emerald-200">
                    Approved
                  </span>
                </div>

                <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-3 space-y-2">
                  <p className="text-xs font-semibold text-slate-100">
                    AI-based Graduation Project Portal
                  </p>
                  <p className="text-[11px] text-slate-400 line-clamp-3">
                    Final-year students publish their capstone projects with
                    videos, screenshots and detailed descriptions, while professors
                    approve and companies can contact them directly.
                  </p>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1">
                    <span>By: Ahmed · CS · 4th year</span>
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      ❤️ 42 · ⭐ 5.0
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px] mt-3">
                  <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2 space-y-1">
                    <p className="font-semibold text-slate-100">Students</p>
                    <p className="text-slate-400">
                      Upload media, files and contact details.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2 space-y-1">
                    <p className="font-semibold text-slate-100">Professors</p>
                    <p className="text-slate-400">
                      Approve, reject and comment on projects.
                    </p>
                  </div>
                  <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-2 space-y-1">
                    <p className="font-semibold text-slate-100">Companies</p>
                    <p className="text-slate-400">
                      See top rated work and contact students.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-4 h-20 w-20 rounded-3xl border border-emerald-500/40 bg-emerald-500/10 blur-sm animate-[bounce_5s_ease-in-out_infinite]" />
            <div className="absolute -top-6 -right-4 h-16 w-16 rounded-full border border-sky-500/40 bg-sky-500/10 blur-sm" />
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="space-y-4">
          <h2 className="text-xl md:text-2xl font-semibold">
            How projectHup works
          </h2>
          <div className="grid md:grid-cols-3 gap-4 text-sm">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <p className="text-xs font-semibold text-emerald-300">
                1 · Students
              </p>
              <p className="font-semibold text-slate-100">
                Upload & describe your project
              </p>
              <p className="text-slate-300 text-xs">
                Add title, description, technologies, media (images, videos,
                files) and professional contact info so companies can reach you.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <p className="text-xs font-semibold text-sky-300">
                2 · Professors
              </p>
              <p className="font-semibold text-slate-100">
                Evaluate and leave feedback
              </p>
              <p className="text-slate-300 text-xs">
                Professors log in with their accounts, approve or reject
                projects, and leave comments visible inside the platform.
              </p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 space-y-2">
              <p className="text-xs font-semibold text-violet-300">
                3 · Companies
              </p>
              <p className="font-semibold text-slate-100">
                Discover top-rated projects
              </p>
              <p className="text-slate-300 text-xs">
                Companies browse approved projects, see likes and comments, and
                contact students directly from their project cards.
              </p>
            </div>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-xl md:text-2xl font-semibold">
              All projects on projectHup
            </h2>
            <a
              href="/explore"
              className="text-xs text-emerald-400 hover:text-emerald-300 underline"
            >
              View all projects →
            </a>
          </div>

          {loading ? (
            <p className="text-slate-400 text-sm">Loading projects...</p>
          ) : topProjects.length === 0 ? (
            <p className="text-slate-400 text-sm">
              No projects yet. Once projects are approved, they will appear here.
            </p>
          ) : (
            <div className="grid md:grid-cols-3 gap-4">
              {topProjects.map((p) => (
                <article
                  key={p.id}
                  className="flex flex-col rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                >
                  {/* ميديا */}
                  {renderMediaPreview(p)}

                  {/* نص المشروع */}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-sm font-semibold text-slate-100 line-clamp-2">
                          {p.title}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {p.studentName} · {p.department}
                        </p>
                      </div>
                      <span className="text-[10px] px-2 py-1 rounded-full border border-emerald-500/60 bg-emerald-500/10 text-emerald-300">
                        APPROVED
                      </span>
                    </div>

                    <p className="text-xs text-slate-300 line-clamp-4">
                      {p.description}
                    </p>

                    <p className="text-[11px] text-slate-400">
                      Technologies: {p.technologies}
                    </p>
                  </div>

                  {/* الفوتر */}
                  <div className="mt-3 flex items-center justify-between text-[11px] text-slate-400">
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      ❤️ {p.likes ?? 0} likes
                    </span>
                    <a
                      href={`/projects/${p.id}`}
                      className="text-emerald-300 hover:text-emerald-200 underline"
                    >
                      View details
                    </a>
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
