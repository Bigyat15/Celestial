import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("session")?.value;

        if (!token) {
            return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
        }

        const session = await prisma.session.findUnique({
            where: { token },
            include: { user: true },
        });

        if (!session || session.expiresAt < new Date()) {
            return NextResponse.json({ message: "Session expired" }, { status: 401 });
        }

        const { password, ...userWithoutPassword } = session.user;

        return NextResponse.json({ user: userWithoutPassword });
    } catch (error) {
        console.error("Profile fetch error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
