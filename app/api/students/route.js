import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const students = await prisma.student.findMany();
    return Response.json(students);
  } catch (error) {
    return Response.json(
      { error: "Error fetching students" },
      { status: 500 }
    );
  }
}
