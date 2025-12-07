import prisma from "@/lib/prisma";
import Link from "next/link";
import { notFound } from "next/navigation";

export default async function ProjectPage({ params }) {
  // 👈 هنا نفك الـ Promise الأول
  const resolvedParams = await params;

  // نحول الـ id لرقم ونتأكد إنه valid
  const rawId = resolvedParams?.id ?? resolvedParams?.projectId;
  const projectId = Number(rawId);

  // بدل صفحة Error مخصصة، لو فيه مشكلة في الـ id نرمي 404 بس
  if (!rawId || Number.isNaN(projectId)) {
 return (
      <main className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center">
        <div className="text-center space-y-2">
          <h1 className="text-2xl font-semibold text-red-400">
            Invalid project id
          </h1>
          <p className="text-sm text-slate-400">
            Received id: <span className="font-mono">{String(rawId)}</span>
          </p>
          <Link
            href="/explore"
            className="mt-3 inline-flex text-emerald-300 underline"
          >
            ← Back to explore
          </Link>
        </div>
      </main>
    );  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      attachments: true,
    },
  });

  if (!project) {
    notFound();
  }

 
  const status = (project.status || "PENDING").toUpperCase();

  const statusClasses =
    status === "APPROVED"
      ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-200"
      : status === "REJECTED"
      ? "border-rose-500/70 bg-rose-500/10 text-rose-200"
      : "border-yellow-500/70 bg-yellow-500/10 text-yellow-200";

  const attachments = project.attachments || [];

  // لو مفيش attachments في الجدول الجديد نستخدم النظام القديم
  const hasLegacyAttachment = project.attachmentUrl && !attachments.length;

  // نحدد أول مرفق للبريفيو الكبير
  const primaryAttachment =
    attachments[0] ||
    (hasLegacyAttachment
      ? {
          id: "legacy",
          url: project.attachmentUrl,
          type: project.attachmentType || "file",
        }
      : null);

  const extraAttachments =
    primaryAttachment && attachments.length > 1
      ? attachments.slice(1)
      : attachments.length === 0 && hasLegacyAttachment
      ? [] // مفيش غير القديم
      : [];

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 pb-16">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 md:py-10">
        {/* أعلى الصفحة: رجوع + الحالة */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <Link href="/explore" className="hover:text-emerald-300">
              ← Back to explore
            </Link>
            <span className="text-slate-600">/</span>
            <span>Project #{project.id}</span>
          </div>

          <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-semibold uppercase tracking-wide ${statusClasses}`}
          >
            {status}
          </span>
        </header>

        {/* كارت المعلومات الأساسية */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg shadow-black/30 space-y-4">
          <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
            <div className="space-y-2">
              <p className="text-[11px] text-slate-400">Project #{project.id}</p>
              <h1 className="text-2xl md:text-3xl font-bold text-slate-50">
                {project.title}
              </h1>

              <p className="text-xs text-slate-400">
                By{" "}
                <span className="font-medium text-slate-100">
                  {project.studentName || "Unknown student"}
                </span>
                {project.studentEmail && (
                  <>
                    {" "}
                    ·{" "}
                    <a
                      href={`mailto:${project.studentEmail}`}
                      className="text-emerald-300 underline"
                    >
                      {project.studentEmail}
                    </a>
                  </>
                )}
              </p>

              <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
                {project.department && (
                  <span className="inline-flex items-center rounded-full bg-slate-950/80 px-3 py-1 text-slate-200">
                    🎓 {project.department}
                  </span>
                )}
                {project.technologies && (
                  <span className="inline-flex items-center rounded-full bg-slate-950/80 px-3 py-1 text-slate-200">
                    🧩 {project.technologies}
                  </span>
                )}
                <span className="inline-flex items-center rounded-full bg-slate-950/80 px-3 py-1 text-slate-200">
                  ❤️ {project.likes ?? 0} likes
                </span>
              </div>
            </div>

            {/* لينك خارجي لو موجود */}
            {project.link && (
              <div className="mt-2 shrink-0 md:mt-0">
                <a
                  href={project.link}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-500/60 bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/20"
                >
                  External project link
                  <span>↗</span>
                </a>
              </div>
            )}
          </div>

          {/* وصف سريع */}
          {project.description && (
            <p className="text-sm leading-relaxed text-slate-200">
              {project.description}
            </p>
          )}
        </section>

        {/* الميديا و المرفقات */}
        <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold text-slate-100">
              Media & attachments
            </h2>
            {attachments.length + (hasLegacyAttachment ? 1 : 0) > 1 && (
              <p className="text-[11px] text-slate-400">
                {attachments.length + (hasLegacyAttachment ? 1 : 0)} files
                attached
              </p>
            )}
          </div>

          {/* البريفيو الأساسي */}
          {primaryAttachment ? (
            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
              {primaryAttachment.type === "image" && (
                <img
                  src={primaryAttachment.url}
                  alt={project.title}
                  className="h-full w-full max-h-[420px] object-contain bg-slate-900"
                />
              )}

              {primaryAttachment.type === "video" && (
                <video
                  src={primaryAttachment.url}
                  controls
                  className="h-full w-full max-h-[420px] rounded-xl bg-black"
                />
              )}

              {primaryAttachment.type === "file" && (
                <div className="flex items-center justify-between px-4 py-3 text-xs">
                  <div className="flex items-center gap-2 text-slate-200">
                    <span className="text-lg">📄</span>
                    <span className="truncate">
                      {primaryAttachment.url.split("/").pop()}
                    </span>
                  </div>
                  <a
                    href={primaryAttachment.url}
                    target="_blank"
                    className="text-emerald-300 underline"
                  >
                    Open file
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/80 text-sm text-slate-400">
              No media uploaded for this project.
            </div>
          )}

          {/* ثامبنيلات لباقي الملفات لو موجودة */}
          {extraAttachments.length > 0 && (
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {extraAttachments.map((att) => (
                <a
                  key={att.id}
                  href={att.url}
                  target="_blank"
                  className="group relative overflow-hidden rounded-lg border border-slate-800 bg-slate-950"
                >
                  {att.type === "image" && (
                    <img
                      src={att.url}
                      alt={project.title}
                      className="h-24 w-full object-cover transition duration-200 group-hover:scale-105 group-hover:opacity-90"
                    />
                  )}
                  {att.type === "video" && (
                    <video
                      src={att.url}
                      className="h-24 w-full object-cover opacity-90"
                      muted
                    />
                  )}
                  {att.type === "file" && (
                    <div className="flex h-24 w-full flex-col items-center justify-center gap-1 text-[11px] text-slate-200">
                      <span className="text-xl">📄</span>
                      <span className="line-clamp-2 px-2 text-center">
                        {att.url.split("/").pop()}
                      </span>
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent opacity-0 group-hover:opacity-100 transition" />
                </a>
              ))}
            </div>
          )}
        </section>

        {/* الكونتاكت + معلومات إضافية */}
        <section className="grid gap-4 md:grid-cols-[2fr,1.4fr]">
          {/* Contact */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-5 space-y-3">
            <h2 className="text-lg font-semibold text-slate-100">Contact</h2>
            <p className="text-[13px] text-slate-300">
              Contact for this project (for companies or collaborations):
            </p>

            <div className="space-y-1 text-sm text-slate-200">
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
              {!project.contactEmail &&
                !project.contactPhone &&
                !project.contactLinkedIn && (
                  <p className="text-slate-400 text-sm">
                    No contact information was provided for this project.
                  </p>
                )}
            </div>
          </div>

          {/* صندوق جانبي للحالة / الإحصائيات / سبب الرفض */}
          <div className="space-y-3">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-sm space-y-2">
              <h3 className="text-sm font-semibold text-slate-100">
                Project status
              </h3>
              <p className="text-xs text-slate-300">
                Current status:{" "}
                <span className={`px-2 py-0.5 rounded-full border text-[11px] ${statusClasses}`}>
                  {status}
                </span>
              </p>
              <p className="text-xs text-slate-400">
                Likes received:{" "}
                <span className="text-emerald-300 font-semibold">
                  {project.likes ?? 0}
                </span>
              </p>
            </div>

            {status === "REJECTED" && project.rejectionReason && (
              <div className="rounded-2xl border border-rose-700 bg-rose-950/70 p-4 text-xs text-rose-100 space-y-1">
                <h3 className="font-semibold text-rose-200">
                  Rejection reason
                </h3>
                <p>{project.rejectionReason}</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
