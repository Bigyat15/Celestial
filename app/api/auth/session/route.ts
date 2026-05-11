import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("session")?.value;

  if (!sessionToken) {
    return NextResponse.json({ message: "No session token found" }, { status: 401 });
  }

  try {
    const session = await prisma.session.findUnique({
      where: { token: sessionToken },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            status: true,
          },
        },
      },
    });

    if (!session || !session.user) {
      return NextResponse.json({ message: "Invalid session" }, { status: 401 });
    }

    // Optionally check for expired session here
    if (new Date() > session.expiresAt) {
      return NextResponse.json({ message: "Session expired" }, { status: 401 });
    }

    return NextResponse.json({ user: session.user });
  } catch (error) {
    console.error("Session verification error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
