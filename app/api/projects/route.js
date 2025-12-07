import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import fs from "fs";
import path from "path";

/**
 * GET /api/projects
 * query:
 *   status=APPROVED | PENDING | REJECTED
 *   studentName=...
 */
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const studentName = searchParams.get("studentName");

    const where = {};

    if (status) {
      where.status = status.toUpperCase();
    }

    if (studentName) {
      where.studentName = studentName;
    }

    const projects = await prisma.project.findMany({
      where,
      orderBy: { id: "desc" },
      include: {
        attachments: true, // ✅ رجّع المرفقات مع المشروع
      },
    });

    return NextResponse.json(projects);
  } catch (error) {
    console.error("GET /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}
// POST /api/projects  (إضافة مشروع جديد مع أكتر من مرفق)
export async function POST(request) {
  try {
    const formData = await request.formData();

    const title = formData.get("title");
    const description = formData.get("description");
    const department = formData.get("department");
    const technologies = formData.get("technologies");
    const link = formData.get("link") || null;

    const studentName = formData.get("studentName");
    const studentEmail = formData.get("studentEmail") || null;

    const contactEmail = formData.get("contactEmail") || null;
    const contactPhone = formData.get("contactPhone") || null;
    const contactLinkedIn = formData.get("contactLinkedIn") || null;

    // 👈 هنا بناخد كل الملفات اللي جاية من الفورم
    const files = formData.getAll("attachment") || [];

    if (!title || !description || !department || !technologies || !studentName) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // 1) أنشئ المشروع الأول (من غير أي attachmentUrl / attachmentType)
    const project = await prisma.project.create({
      data: {
        title,
        description,
        department,
        technologies,
        link,
        status: "PENDING",
        studentName,
        studentEmail,
        contactEmail,
        contactPhone,
        contactLinkedIn,
      },
    });

    // 2) جهّز فولدر الرفع
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await fs.promises.mkdir(uploadDir, { recursive: true });

    const attachmentsToCreate = [];

    // 3) لف على كل ملف واحفظه + أدخل record في جدول المرفقات
    for (const file of files) {
      // ممكن يكون null أو string لو حد لعب في الفورم
      if (!file || typeof file === "string" || file.size === 0) continue;

      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);

      const originalName = file.name || "file";
      const ext = path.extname(originalName);
      const baseName = path
        .basename(originalName, ext)
        .replace(/\s+/g, "-")
        .toLowerCase();

      const unique = Math.random().toString(36).slice(2, 8);
      const fileName = `${Date.now()}-${unique}-${baseName}${ext}`;
      const filePath = path.join(uploadDir, fileName);

      await fs.promises.writeFile(filePath, buffer);

      const url = `/uploads/${fileName}`;

      const mime = file.type || "";
      let type = "file";
      if (mime.startsWith("image/")) type = "image";
      else if (mime.startsWith("video/")) type = "video";

      attachmentsToCreate.push({
        projectId: project.id,
        url,
        type,
      });
    }

    // 4) سجّل المرفقات في قاعدة البيانات لو فيه أي حاجة
    if (attachmentsToCreate.length > 0) {
      await prisma.projectAttachment.createMany({
        data: attachmentsToCreate,
      });
    }

    // 5) رجّع المشروع مع المرفقات
    const projectWithAttachments = await prisma.project.findUnique({
      where: { id: project.id },
      include: {
        attachments: true,
      },
    });

    return NextResponse.json(projectWithAttachments, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}

/**
 * PATCH /api/projects
 * يستخدمها الدكتور لتغيير حالة المشروع
 * body: { id, status, rejectionReason? }
 */
export async function PATCH(request) {
  try {
    const body = await request.json();
    const { id, status, rejectionReason } = body;

    if (!id || !status) {
      return NextResponse.json(
        { error: "id and status are required" },
        { status: 400 }
      );
    }

    const updated = await prisma.project.update({
      where: { id: Number(id) },
      data: {
        status: status.toUpperCase(),
        rejectionReason: rejectionReason || null,
      },
      include: {
        attachments: true,
      },
    });

    return NextResponse.json(updated, { status: 200 });
  } catch (error) {
    console.error("PATCH /api/projects error:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}
