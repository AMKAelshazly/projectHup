 import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const body = await request.json();
    const { username, password } = body;

    let user = await prisma.student.findUnique({ where: { username } });
    let role = "student";

    if (!user) {
      user = await prisma.professor.findUnique({ where: { username } });
      role = user ? "professor" : null;
    }

    if (!user || !role) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );
    }

    return NextResponse.json({
      id: user.id,
      name: user.name,
      email: user.email ?? null,
      username: user.username,
      role, // "student" or "professor"
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Something went wrong while logging in" },
      { status: 500 }
    );
  }
}

