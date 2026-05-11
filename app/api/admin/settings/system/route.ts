import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

async function isAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return false;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });

  return session?.user?.role === "Admin";
}

export async function GET() {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    let settings = await prisma.systemSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      settings = await prisma.systemSettings.create({
        data: { id: 1 },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Fetch Settings Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    if (!(await isAdmin())) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { storeName, supportEmail, description, announcement } = await request.json();

    const settings = await prisma.systemSettings.upsert({
      where: { id: 1 },
      update: { storeName, supportEmail, description, announcement },
      create: { id: 1, storeName, supportEmail, description, announcement },
    });

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Update Settings Error:", error);
    return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
  }
}
