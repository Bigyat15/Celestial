import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        const { id } = await params;
        const reviewId = parseInt(id);

        if (!session) {
            return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
        }

        const { rating, comment } = await req.json();

        const existingReview = await prisma.reviews.findUnique({
            where: { id: reviewId }
        });

        if (!existingReview) {
            return NextResponse.json({ message: "Review not found" }, { status: 404 });
        }

        if (existingReview.user_id !== session.userId) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
        }

        const updatedReview = await prisma.reviews.update({
            where: { id: reviewId },
            data: {
                rating: parseInt(rating),
                comment,
            }
        });

        return NextResponse.json(updatedReview);
    } catch (error) {
        console.error("Update review error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const session = await getSession();
        const { id } = await params;
        const reviewId = parseInt(id);

        if (!session) {
            return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
        }

        const existingReview = await prisma.reviews.findUnique({
            where: { id: reviewId }
        });

        if (!existingReview) {
            return NextResponse.json({ message: "Review not found" }, { status: 404 });
        }

        // Allow deletion if admin
        if (existingReview.user_id !== session.userId && session.user.role !== "Admin") {
            return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
        }

        await prisma.reviews.delete({
            where: { id: reviewId }
        });

        return NextResponse.json({ message: "Review deleted" });
    } catch (error) {
        console.error("Delete review error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
