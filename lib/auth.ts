import { cookies } from "next/headers";
import prisma from "@/lib/prisma";

export async function getSession() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("session")?.value;

        if (!token) return null;

        const session = await prisma.session.findUnique({
            where: { token },
            include: { user: true },
        });

        if (!session || session.expiresAt < new Date()) return null;

        return session;
    } catch (error) {
        console.error("Auth error:", error);
        return null;
    }
}
