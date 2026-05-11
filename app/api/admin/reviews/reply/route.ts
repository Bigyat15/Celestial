import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session || session.user.role !== "Admin") {
            return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
        }

        const { reviewId, reply } = await req.json();

        if (!reviewId || reply === undefined) {
            return NextResponse.json({ message: "Review ID and reply are required" }, { status: 400 });
        }

        const updatedReview = await prisma.reviews.update({
            where: { id: parseInt(reviewId) },
            data: {
                admin_reply: reply,
                admin_replied_at: new Date(),
            }
        });

        return NextResponse.json(updatedReview);
    } catch (error) {
        console.error("Admin reply error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
