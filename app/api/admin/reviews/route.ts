import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET() {
    try {
        const session = await getSession();

        if (!session || session.user.role !== "Admin") {
            return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
        }

        const reviews = await prisma.reviews.findMany({
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                    }
                },
                product: true,
            },
            orderBy: { created_at: "desc" }
        });

        return NextResponse.json(reviews);
    } catch (error) {
        console.error("Admin fetch reviews error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
