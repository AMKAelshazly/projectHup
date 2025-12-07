 // app/api/project-comments/route.js

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET /api/project-comments?projectId=7
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = Number(searchParams.get("projectId"));

    if (!projectId || Number.isNaN(projectId)) {
      return NextResponse.json(
        { error: "projectId is required and must be a number" },
        { status: 400 }
      );
    }

    const comments = await prisma.projectComment.findMany({
      where: { projectId },
      orderBy: { createdAt: "desc" },
      include: {
        professor: true,
      },
    });

    return NextResponse.json(comments, { status: 200 });
  } catch (error) {
    console.error("GET /api/project-comments error:", error);
    return NextResponse.json(
      { error: "Failed to fetch comments" },
      { status: 500 }
    );
  }
}

// POST /api/project-comments
export async function POST(request) {
  try {
    const body = await request.json();
    const { projectId, professorId, content } = body;

    // ممكن تعتمد على الهيدر لو حابب:
    const role = request.headers.get("x-user-role");

    if (role !== "PROFESSOR") {
      return NextResponse.json(
        { error: "Only professors can add comments" },
        { status: 403 }
      );
    }

    if (
      !projectId ||
      Number.isNaN(Number(projectId)) ||
      !professorId ||
      Number.isNaN(Number(professorId)) ||
      !content
    ) {
      return NextResponse.json(
        { error: "projectId, professorId and content are required" },
        { status: 400 }
      );
    }

    const comment = await prisma.projectComment.create({
      data: {
        projectId: Number(projectId),
        professorId: Number(professorId),
        content,
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (error) {
    console.error("POST /api/project-comments error:", error);
    return NextResponse.json(
      { error: "Failed to add comment" },
      { status: 500 }
    );
  }
}
