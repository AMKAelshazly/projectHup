 // app/profile/page.js
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function ProfilePage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  // ✅ تأمين الصفحة: لازم يكون logged in (طالب أو دكتور)
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem("authUser");
      if (!stored) {
        router.push("/login");
        return;
      }

      const parsed = JSON.parse(stored);
      if (!parsed || !parsed.role) {
        router.push("/login");
        return;
      }

      setUser(parsed);
    } catch (e) {
      console.error("Error parsing authUser in profile:", e);
      router.push("/login");
      return;
    } finally {
      setCheckingAuth(false);
    }
  }, [router]);

  // تحميل كل المشاريع (نستخدمها في البروفايل للطالب والدكتور)
  useEffect(() => {
    async function loadProjects() {
      try {
        const res = await fetch("/api/projects");
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
        setProjects([]);
      } finally {
        setLoadingProjects(false);
      }
    }

    loadProjects();
  }, []);

  // المشاريع الخاصة بالطالب الحالي (لو هو student)
  const myStudentProjects = useMemo(() => {
    if (!user || user.role !== "student") return [];
    return projects.filter((p) => {
      if (user.email && p.studentEmail) {
        return p.studentEmail === user.email;
      }
      return p.studentName === user.name;
    });
  }, [projects, user]);

  // إحصائيات الطالب
  const studentStats = useMemo(() => {
    const total = myStudentProjects.length;
    const approved = myStudentProjects.filter((p) => p.status === "APPROVED").length;
    const rejected = myStudentProjects.filter((p) => p.status === "REJECTED").length;
    const pending = myStudentProjects.filter((p) => p.status === "PENDING").length;
    const totalLikes = myStudentProjects.reduce(
      (sum, p) => sum + (p.likes || 0),
      0
    );

    return { total, approved, rejected, pending, totalLikes };
  }, [myStudentProjects]);

  // إحصائيات عامة للدكتور (على مستوى كل المشاريع)
  const professorStats = useMemo(() => {
    const total = projects.length;
    const approved = projects.filter((p) => p.status === "APPROVED").length;
    const rejected = projects.filter((p) => p.status === "REJECTED").length;
    const pending = projects.filter((p) => p.status === "PENDING").length;
    const totalLikes = projects.reduce((sum, p) => sum + (p.likes || 0), 0);

    return { total, approved, rejected, pending, totalLikes };
  }, [projects]);

  // أحدث مشاريع Pending للدكتور عشان يروح يقيّمها
  const recentPending = useMemo(() => {
    return projects
      .filter((p) => p.status === "PENDING")
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 5);
  }, [projects]);
  // 🖼 Preview لمرفق واحد في كروت البروفايل
  function renderMedia(project) {
    const attachments = project.attachments || [];

    // دعم للنظام القديم (attachmentUrl + attachmentType)
    if (attachments.length === 0 && project.attachmentUrl) {
      return (
        <div className="mt-3 rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
          {project.attachmentType === "image" && (
            <img
              src={project.attachmentUrl}
              alt={project.title}
              className="w-full h-40 object-cover"
            />
          )}

          {project.attachmentType === "video" && (
            <video
              src={project.attachmentUrl}
              controls
              className="w-full h-40 object-cover"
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

    // لو مفيش أي مرفقات خالص
    if (attachments.length === 0) return null;

    const first = attachments[0];
    const moreCount = attachments.length - 1;

    return (
      <div className="mt-3 relative rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
        {/* أول مرفق بس كـ Preview */}
        {first.type === "image" && (
          <img
            src={first.url}
            alt={project.title}
            className="w-full h-40 object-cover"
          />
        )}

        {first.type === "video" && (
          <video
            src={first.url}
            controls
            className="w-full h-40 object-cover"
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

        {/* Badge لو فيه مرفقات زيادة */}
        {moreCount > 0 && (
          <div className="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-1 text-[10px] text-slate-100 border border-slate-700">
            +{moreCount} more file{moreCount > 1 ? "s" : ""}
          </div>
        )}
      </div>
    );
  }



  function renderContact(project) {
    if (
      !project.contactEmail &&
      !project.contactPhone &&
      !project.contactLinkedIn
    ) {
      return null;
    }

    return (
      <div className="mt-3 border-t border-slate-800 pt-2 text-[11px] text-slate-300 space-y-1">
        <p className="font-semibold text-slate-100">Contact for this project</p>
        {project.contactEmail && (
          <p>
            Email:{" "}
            <a
              href={`mailto:${project.contactEmail}`}
              className="text-emerald-300 underline"
            >
              {project.contactEmail}
            </a>
          </p>
        )}
        {project.contactPhone && (
          <p>
            Phone:{" "}
            <a
              href={`tel:${project.contactPhone}`}
              className="text-emerald-300 underline"
            >
              {project.contactPhone}
            </a>
          </p>
        )}
        {project.contactLinkedIn && (
          <p>
            LinkedIn:{" "}
            <a
              href={project.contactLinkedIn}
              target="_blank"
              className="text-sky-300 underline"
            >
              {project.contactLinkedIn}
            </a>
          </p>
        )}
      </div>
    );
  }

  if (checkingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <p className="text-sm text-slate-400">Loading profile...</p>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <p className="text-sm text-slate-400">Redirecting...</p>
      </main>
    );
  }

  const initial = (user.name || "U").charAt(0).toUpperCase();

  // 🟢 لو Student → نعرض بروفايل الطالب
  if (user.role === "student") {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Profile header */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-emerald-400 via-sky-400 to-violet-500 flex items-center justify-center text-2xl font-bold text-slate-950 shadow-lg shadow-emerald-500/30">
                {initial}
              </div>
              <div className="space-y-1">
                <p className="text-xs text-emerald-300 font-semibold">
                  Student profile
                </p>
                <h1 className="text-2xl font-bold">
                  {user.name || "Student"}
                </h1>
                <p className="text-[11px] text-slate-300">
                  Username:{" "}
                  <span className="text-slate-100">{user.username}</span>
                </p>
                {user.email && (
                  <p className="text-[11px] text-slate-300">
                    Email:{" "}
                    <a
                      href={`mailto:${user.email}`}
                      className="text-emerald-300 underline"
                    >
                      {user.email}
                    </a>
                  </p>
                )}
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
                <p className="text-[10px] text-slate-400">Total projects</p>
                <p className="mt-1 text-lg font-semibold text-slate-100">
                  {studentStats.total}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-600/60 bg-emerald-500/10 p-3">
                <p className="text-[10px] text-emerald-200">Approved</p>
                <p className="mt-1 text-lg font-semibold text-emerald-200">
                  {studentStats.approved}
                </p>
              </div>
              <div className="rounded-xl border border-yellow-600/60 bg-yellow-500/10 p-3">
                <p className="text-[10px] text-yellow-200">Pending</p>
                <p className="mt-1 text-lg font-semibold text-yellow-200">
                  {studentStats.pending}
                </p>
              </div>
              <div className="rounded-xl border border-sky-600/60 bg-sky-500/10 p-3">
                <p className="text-[10px] text-sky-200">Total likes</p>
                <p className="mt-1 text-lg font-semibold text-sky-200">
                  {studentStats.totalLikes}
                </p>
              </div>
            </div>
          </section>

          {/* Projects list */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Your projects</h2>
              <p className="text-[11px] text-slate-400">
                You have {studentStats.total} project
                {studentStats.total === 1 ? "" : "s"} on projectHup.
              </p>
            </div>

            {loadingProjects ? (
              <p className="text-slate-400 text-sm">Loading your projects...</p>
            ) : myStudentProjects.length === 0 ? (
              <p className="text-slate-400 text-sm">
                You haven't submitted any projects yet.{" "}
                <a
                  href="/students"
                  className="text-emerald-300 underline"
                >
                  Submit your first project from the student dashboard.
                </a>
              </p>
            ) : (
              <div className="space-y-3">
                {myStudentProjects.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-sm md:text-base font-semibold text-slate-100">
                          {p.title}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {p.department || "No department"} ·{" "}
                          <span className="text-emerald-300">
                            {p.status || "PENDING"}
                          </span>
                        </p>
                      </div>
                       <div className="flex flex-col items-end gap-2 text-[11px] text-slate-400">
    {/* زر يفتح صفحة المشروع */}
    <Link
      href={`/projects/${p.id}`}
      className="inline-flex items-center gap-1 rounded-full bg-emerald-500/90 px-3 py-1 font-medium text-slate-950 hover:bg-emerald-400"
    >
      View project
      <span>↗</span>
    </Link>

    {/* عدد اللايكس تحت الزر */}
    <p className="inline-flex items-center gap-1 text-emerald-300">
      ❤️ {p.likes ?? 0} likes
    </p>
  </div>

                    </div>

                    <p className="mt-2 text-xs text-slate-300">
                      {p.description}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Technologies: {p.technologies || "—"}
                    </p>

                    {p.link && (
                      <a
                        href={p.link}
                        target="_blank"
                        className="mt-1 inline-flex text-[11px] text-emerald-300 underline"
                      >
                        External project link
                      </a>
                    )}

                    {renderMedia(p)}
                    {renderContact(p)}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  // 🟣 لو Professor → نعرض بروفايل الدكتور
  if (user.role === "professor") {
    return (
      <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Professor header */}
          <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-sky-400 via-emerald-400 to-violet-500 flex items-center justify-center text-2xl font-bold text-slate-950 shadow-lg shadow-sky-500/30">
                {initial}
              </div>
              <div className="space-y-1">
                <p className="text-xs text-sky-300 font-semibold">
                  Professor profile
                </p>
                <h1 className="text-2xl font-bold">
                  {user.name || "Professor"}
                </h1>
                <p className="text-[11px] text-slate-300">
                  Username:{" "}
                  <span className="text-slate-100">{user.username}</span>
                </p>
                {user.email && (
                  <p className="text-[11px] text-slate-300">
                    Email:{" "}
                    <a
                      href={`mailto:${user.email}`}
                      className="text-sky-300 underline"
                    >
                      {user.email}
                    </a>
                  </p>
                )}
                <p className="text-[11px] text-slate-400">
                  Use the{" "}
                  <a href="/professors" className="text-emerald-300 underline">
                    Professors panel
                  </a>{" "}
                  to review, approve, reject and comment on student projects.
                </p>
              </div>
            </div>

            {/* Stats على مستوى المنصة */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="rounded-xl border border-slate-700 bg-slate-950/70 p-3">
                <p className="text-[10px] text-slate-400">Total projects</p>
                <p className="mt-1 text-lg font-semibold text-slate-100">
                  {professorStats.total}
                </p>
              </div>
              <div className="rounded-xl border border-emerald-600/60 bg-emerald-500/10 p-3">
                <p className="text-[10px] text-emerald-200">Approved</p>
                <p className="mt-1 text-lg font-semibold text-emerald-200">
                  {professorStats.approved}
                </p>
              </div>
              <div className="rounded-xl border border-yellow-600/60 bg-yellow-500/10 p-3">
                <p className="text-[10px] text-yellow-200">Pending</p>
                <p className="mt-1 text-lg font-semibold text-yellow-200">
                  {professorStats.pending}
                </p>
              </div>
              <div className="rounded-xl border border-rose-600/60 bg-rose-500/10 p-3">
                <p className="text-[10px] text-rose-200">Rejected</p>
                <p className="mt-1 text-lg font-semibold text-rose-200">
                  {professorStats.rejected}
                </p>
              </div>
            </div>
          </section>

          {/* Pending projects preview */}
          <section className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xl font-semibold">Latest pending projects</h2>
              <a
                href="/professors"
                className="text-[11px] text-emerald-300 underline"
              >
                Go to full review panel
              </a>
            </div>

            {loadingProjects ? (
              <p className="text-slate-400 text-sm">Loading projects...</p>
            ) : recentPending.length === 0 ? (
              <p className="text-slate-400 text-sm">
                There are no pending projects at the moment.
              </p>
            ) : (
              <div className="space-y-3">
                {recentPending.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <h3 className="text-sm md:text-base font-semibold text-slate-100">
                          {p.title}
                        </h3>
                        <p className="text-[11px] text-slate-400">
                          {p.studentName || "Unknown student"} ·{" "}
                          {p.department || "No department"}
                        </p>
                      </div>
                                           <div className="flex flex-col items-end gap-2">
                        <span className="text-[10px] px-2 py-1 rounded-full border border-yellow-500/70 bg-yellow-500/15 text-yellow-200">
                          PENDING
                        </span>
                        <Link
                          href={`/projects/${p.id}`}
                          className="text-[11px] text-emerald-300 underline"
                        >
                          View project ↗
                        </Link>
                      </div>

                    </div>

                    <p className="mt-2 text-xs text-slate-300 line-clamp-3">
                      {p.description}
                    </p>

                    <p className="mt-1 text-[11px] text-slate-400">
                      Technologies: {p.technologies || "—"}
                    </p>

                    {renderMedia(p)}
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    );
  }

  // في حالة role غريبة (احتياطي)
  return (
    <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
      <p className="text-sm text-slate-400">Unknown role. Please log in again.</p>
    </main>
  );
}
