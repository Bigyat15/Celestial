import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const productId = searchParams.get("productId");

    if (!productId) {
        return NextResponse.json({ message: "Product ID is required" }, { status: 400 });
    }

    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json({ eligible: false, alreadyReviewed: false, userId: null });
        }

        const deliveredOrder = await prisma.orders.findFirst({
            where: {
                user_id: session.userId,
                order_status: "delivered",
                order_items: {
                    some: {
                        product_id: parseInt(productId)
                    }
                }
            }
        });

        const existingReview = await prisma.reviews.findFirst({
            where: {
                user_id: session.userId,
                product_id: parseInt(productId)
            }
        });

        return NextResponse.json({
            eligible: !!deliveredOrder,
            alreadyReviewed: !!existingReview,
            userId: session.userId
        });
    } catch (error) {
        console.error("Check eligibility error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
