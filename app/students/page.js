// app/students/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function StudentsPage() {
  const router = useRouter();

  const [projects, setProjects] = useState([]);
  const [loadingProjects, setLoadingProjects] = useState(true);

  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
 

  const [form, setForm] = useState({
    title: "",
    description: "",
    department: "",
    technologies: "",
    link: "",
    studentName: "",
    studentEmail: "",
    contactEmail: "",
    contactPhone: "",
    contactLinkedIn: "",
  });

  // ✅ مرفقات
const [attachmentFiles, setAttachmentFiles] = useState([]); // Array فاضية من الأول

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [likeLoadingId, setLikeLoadingId] = useState(null);
  const [likedProjects, setLikedProjects] = useState([]); // 👈 جديد

  function removeFile(index) {
  setAttachmentFiles((prev) => prev.filter((_, i) => i !== index));
  }

  // ✅ تأمين: الصفحة دي للـ student بس
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem("authUser");
      if (!stored) {
        router.push("/login");
        return;
      }

      const parsed = JSON.parse(stored);

      if (!parsed || parsed.role !== "student") {
        router.push("/login");
        return;
      }

      setUser(parsed);
      setForm((prev) => ({
        ...prev,
        studentName: parsed.name || "",
        studentEmail: parsed.email || "",
        contactEmail: parsed.email || "",
      }));
    } catch (e) {
      console.error("Error parsing authUser:", e);
      router.push("/login");
      return;
    } finally {
      setCheckingAuth(false);
    }
  }, [router]);

    // تحميل المشاريع اللي اتعملها لايك قبل كده من localStorage (نفس المفتاح بتاع Explore)
  useEffect(() => {
    if (typeof window === "undefined") return;

    try {
      const stored = localStorage.getItem("likedProjects");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setLikedProjects(parsed);
        }
      }
    } catch (e) {
      console.error("Error reading likedProjects from localStorage", e);
    }
  }, []);


  // تحميل المشاريع
  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch("/api/projects");
        if (!res.ok) {
          console.error("Failed to load projects", await res.text());
          setProjects([]);
          return;
        }
        const data = await res.json();
        setProjects(Array.isArray(data) ? data : []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingProjects(false);
      }
    }

    fetchProjects();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }
  function handleFileChange(e) {
  const selectedFiles = Array.from(e.target.files || []);

  // 👈 نزود الملفات الجديدة على القديمة بدل ما نمسحها
  setAttachmentFiles((prev) => {
    // نشيل التكرار لو نفس الملف اتختار مرتين
    const existingKeys = new Set(
      prev.map((f) => `${f.name}-${f.size}-${f.lastModified}`)
    );

    const merged = [...prev];

    for (const file of selectedFiles) {
      const key = `${file.name}-${file.size}-${file.lastModified}`;
      if (!existingKeys.has(key)) {
        merged.push(file);
      }
    }

    return merged;
  });

  // يسمح تحدد نفس الملف تاني لو عايز
  e.target.value = "";
}



  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!user || user.role !== "student") {
      setError("You must be logged in as a student to submit a project.");
      return;
    }

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => {
        fd.append(key, value ?? "");
      });

      // ✅ مهم: نفس الاسم اللي ال API مستنيه
      if (attachmentFiles && attachmentFiles.length > 0) {
        attachmentFiles.forEach((file) => {
          fd.append("attachment", file); // خليه نفس الاسم اللي الـ API بيستخدمه
        });
      }

      const res = await fetch("/api/projects", {
        method: "POST",
        body: fd,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Something went wrong");
        return;
      }

      setProjects((prev) => [data, ...prev]);
      setSuccess("Project submitted successfully! ✅");

      setForm((prev) => ({
        ...prev,
        title: "",
        description: "",
        department: "",
        technologies: "",
        link: "",
        contactPhone: "",
        contactLinkedIn: "",
      }));

      // ✅ فضّي المرفقات
      setAttachmentFiles([]);
    } catch (err) {
      console.error(err);
      setError("Error submitting project");
    }
  }
  // حالياً بنسمح لأي student يعمل like (مش دكتور) — مرة واحدة لكل مشروع من نفس المتصفح
  async function handleLike(projectId) {
    setError("");

    if (!user) {
      setError("You must be logged in to like a project.");
      return;
    }

    // لو المشروع ده متعمله لايك قبل كده من نفس المتصفح → ما نعملش حاجة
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

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Error liking project");
        return;
      }

      // نحدّث اللايكس بس للمشروع المناسب
      setProjects((prev) =>
        prev.map((p) =>
          p.id === data.id ? { ...p, likes: data.likes } : p
        )
      );

      // نسجل إن المشروع ده اتعمله لايك في localStorage
      const newLiked = [...likedProjects, projectId];
      setLikedProjects(newLiked);
      if (typeof window !== "undefined") {
        localStorage.setItem("likedProjects", JSON.stringify(newLiked));
      }
    } catch (e) {
      console.error(e);
      setError("Error liking project");
    } finally {
      setLikeLoadingId(null);
    }
  }

  // 🖼 Preview لمرفق واحد بس في الكارت
  function renderMediaPreview(project) {
    const attachments = project.attachments || [];

    // دعم للنظام القديم (قبل ما نستخدم جدول attachments)
    if (attachments.length === 0 && project.attachmentUrl) {
      return (
        <div className="mt-2 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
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

    // لو مفيش مرفقات خالص
    if (attachments.length === 0) return null;

    const first = attachments[0];
    const moreCount = attachments.length - 1;

    return (
      <div className="mt-2 relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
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

        {moreCount > 0 && (
          <div className="absolute right-2 bottom-2 rounded-full bg-black/70 px-2 py-1 text-[10px] text-slate-100 border border-slate-700">
            +{moreCount} more file{moreCount > 1 ? "s" : ""}
          </div>
        )}
      </div>
    );
  }


function renderMedia(project) {
  const attachments = project.attachments || [];

  // 🔁 لو لسه عندنا النظام القديم (مرفق واحد بس من قبل التعديل)
  if (attachments.length === 0 && project.attachmentUrl) {
    return (
      <div className="mt-2 rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
        {project.attachmentType === "image" && (
          <img
            src={project.attachmentUrl}
            alt={project.title}
            className="w-full h-48 object-cover"
          />
        )}
        {project.attachmentType === "video" && (
          <video
            src={project.attachmentUrl}
            controls
            className="w-full h-48 object-cover"
          />
        )}
        {project.attachmentType === "file" && (
          <a
            href={project.attachmentUrl}
            target="_blank"
            className="block px-3 py-2 text-xs text-sky-400 underline"
          >
            Open attachment
          </a>
        )}
      </div>
    );
  }

  // مفيش أي مرفقات
  if (attachments.length === 0) return null;

  // ✅ هنا النظام الجديد: ناخد أول مرفق بس كـ Preview
  const first = attachments[0];
  const moreCount = attachments.length - 1;

  return (
    <div className="mt-2 relative rounded-lg overflow-hidden border border-slate-800 bg-slate-950">
      {/* الميديا الأساسية */}
      {first.type === "image" && (
        <img
          src={first.url}
          alt={project.title}
          className="w-full h-48 object-cover"
        />
      )}

      {first.type === "video" && (
        <video
          src={first.url}
          controls
          className="w-full h-48 object-cover"
        />
      )}

      {first.type === "file" && (
        <div className="flex items-center justify-between px-3 py-2 text-xs">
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

      {/* لو فيه مرفقات زيادة نظهر Badge +2 more */}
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
      <div className="mt-2 border-t border-slate-800 pt-2 text-xs text-slate-300 space-y-1">
        <p className="font-semibold text-slate-200">Contact:</p>
        {project.contactEmail && (
          <p>
            Email:{" "}
            <a
              href={`mailto:${project.contactEmail}`}
              className="text-emerald-400 underline"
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
              className="text-emerald-400 underline"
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
              className="text-sky-400 underline"
            >
              {project.contactLinkedIn}
            </a>
          </p>
        )}
      </div>
    );
  }

  // أثناء التشييك
  if (checkingAuth) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <p className="text-sm text-slate-400">Checking student access...</p>
      </main>
    );
  }

  // لو مفيش student صالح
  if (!user || user.role !== "student") {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <p className="text-sm text-slate-400">Redirecting to login...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 px-4 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold">Student dashboard</h1>
          <p className="text-slate-300 text-sm">
            Welcome, {user?.name || "student"} – here you can submit and manage
            your projects on projectHup.
          </p>
        </header>

        {/* فورم إضافة مشروع */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-xl font-semibold mb-2">Submit a new project</h2>

          {error && <p className="text-sm text-red-400">{error}</p>}
          {success && <p className="text-sm text-emerald-400">{success}</p>}

          <form
            onSubmit={handleSubmit}
            className="grid gap-4 text-sm"
            encType="multipart/form-data"
          >
            {/* بيانات الطالب وطرق التواصل */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1">Student name</label>
                <input
                  name="studentName"
                  value={form.studentName}
                  onChange={handleChange}
                  className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block mb-1">Student email</label>
                <input
                  name="studentEmail"
                  type="email"
                  value={form.studentEmail}
                  onChange={handleChange}
                  className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block mb-1">Contact email</label>
                <input
                  name="contactEmail"
                  type="email"
                  value={form.contactEmail}
                  onChange={handleChange}
                  placeholder="Company will use this to contact you"
                  className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                />
              </div>
              <div>
                <label className="block mb-1">Contact phone</label>
                <input
                  name="contactPhone"
                  value={form.contactPhone}
                  onChange={handleChange}
                  placeholder="+20..."
                  className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                />
              </div>
            </div>

            <div>
              <label className="block mb-1">LinkedIn profile</label>
              <input
                name="contactLinkedIn"
                value={form.contactLinkedIn}
                onChange={handleChange}
                placeholder="https://www.linkedin.com/in/..."
                className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
              />
            </div>

            {/* بيانات المشروع */}
            <div>
              <label className="block mb-1">Project title</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block mb-1">Department</label>
              <input
                name="department"
                value={form.department}
                onChange={handleChange}
                className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block mb-1">Technologies</label>
              <input
                name="technologies"
                value={form.technologies}
                onChange={handleChange}
                placeholder="React, Node.js, AI..."
                className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                required
              />
            </div>

            <div>
              <label className="block mb-1">
                Attachment (image / video / file)
              </label>
              <input
                type="file"
                multiple
                accept="image/*,video/*,.pdf,.zip,.rar,.doc,.docx"
                onChange={handleFileChange}
                className="w-full text-xs text-slate-300"
              />

{attachmentFiles.length > 0 && (
  <ul className="mt-2 text-[12px] text-slate-300 space-y-1">
    {attachmentFiles.map((file, idx) => (
      <li key={idx} className="flex items-center justify-between">
        <span>• {file.name}</span>

        <button
          type="button"
          onClick={() => removeFile(idx)}
          className="text-red-400 hover:text-red-300 text-[11px] underline"
        >
          Remove
        </button>
      </li>
    ))}
  </ul>
)}


            </div>

            <div>
              <label className="block mb-1">Project link (optional)</label>
              <input
                name="link"
                value={form.link}
                onChange={handleChange}
                placeholder="GitHub / live demo (optional)"
                className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
              />
            </div>

            <div>
              <label className="block mb-1">Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                rows={3}
                className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2"
                required
              />
            </div>

            <button
              type="submit"
              className="mt-2 inline-flex items-center justify-center rounded-md bg-emerald-500 hover:bg-emerald-400 text-slate-900 text-sm font-semibold px-4 py-2"

            >
              Submit project
            </button>
          </form>
        </section>

        {/* قائمة المشاريع */}
        <section className="space-y-3">
          <h2 className="text-xl font-semibold">All projects on projectHup</h2>

          {loadingProjects ? (
            <p className="text-slate-400 text-sm">Loading projects...</p>
          ) : projects.length === 0 ? (
            <p className="text-slate-400 text-sm">No projects yet.</p>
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
                    {p.studentName} — {p.department}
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
                      External link
                    </a>
                  )}

                  {/* 🖼 Preview لمرفق واحد */}
                  {renderMediaPreview(p)}

                  {renderContact(p)}

                  {/* زر اللايك */}
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-3">
                    <button
                      onClick={() => handleLike(p.id)}
                      disabled={likeLoadingId === p.id || likedProjects.includes(p.id)}

className={`px-2 py-1 rounded-md border text-xs font-medium transition ${
  likeLoadingId === p.id
    ? "border-emerald-500 bg-emerald-500/20 text-emerald-200 cursor-wait"
    : likedProjects.includes(p.id)
    ? "border-emerald-500 bg-emerald-500/15 text-emerald-200 cursor-not-allowed"
    : "border-slate-700 bg-slate-900 text-slate-100 hover:bg-slate-800"
}`}
                    >
                      {likeLoadingId === p.id ? "Liking..." : "❤️ Like"}
                    </button>
                    <span>{p.likes ?? 0} likes</span>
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

export default StudentsPage;
