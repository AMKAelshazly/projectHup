 // app/api/auth/register-professor/route.js

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";      // <<< ركّز إنها من غير { }

import bcrypt from "bcryptjs";

export async function POST(request) {
  try {
    const { name, email, username, password } = await request.json();

    if (!name || !username || !password) {
      return NextResponse.json(
        { error: "Name, username and password are required" },
        { status: 400 }
      );
    }

    const existing = await prisma.professor.findFirst({
      where: {
        OR: [
          { username },
          email ? { email } : undefined,
        ].filter(Boolean),
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Professor with same username or email already exists" },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const professor = await prisma.professor.create({
      data: {
        name,
        email: email || null,
        username,
        passwordHash,
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
      },
    });

    return NextResponse.json(professor, { status: 201 });
  } catch (error) {
    console.error("Error registering professor:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
