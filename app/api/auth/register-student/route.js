import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";

export async function POST(request) {
  try {
    const body = await request.json();
    const { name, email, username, password } = body;

    // 1) Validate input
    if (!name || !username || !password) {
      return NextResponse.json(
        { error: "Name, username and password are required" },
        { status: 400 }
      );
    }

    // 2) Check if username or email already exists
    const existing = await prisma.student.findFirst({
      where: {
        OR: [
          { username },
          email ? { email } : undefined,
        ].filter(Boolean),
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Username or email is already used" },
        { status: 409 }
      );
    }

    // 3) Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // 4) Create student
    const student = await prisma.student.create({
      data: {
        name,
        email,
        username,
        passwordHash,
      },
    });

    // 5) رجّع الداتا من غير الباسورد
    const { passwordHash: _, ...safeStudent } = student;

    return NextResponse.json(safeStudent, { status: 201 });
  } catch (error) {
    console.error("Register student error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to register student" },
      { status: 500 }
    );
  }
}
