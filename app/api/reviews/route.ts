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
        const reviews = await prisma.reviews.findMany({
            where: { product_id: parseInt(productId) },
            include: {
                user: {
                    select: {
                        name: true,
                        image: true,
                    }
                }
            },
            orderBy: { created_at: "desc" }
        });

        return NextResponse.json(reviews);
    } catch (error) {
        console.error("Fetch reviews error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}

export async function POST(req: Request) {
    try {
        const session = await getSession();

        if (!session) {
            return NextResponse.json({ message: "Not authenticated" }, { status: 401 });
        }

        const { productId, rating, comment } = await req.json();

        if (!productId || !rating) {
            return NextResponse.json({ message: "Product ID and rating are required" }, { status: 400 });
        }

        // Check eligibility: User must have a delivered order with this product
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

        if (!deliveredOrder) {
            return NextResponse.json({ message: "You can only review products that have been delivered to you." }, { status: 403 });
        }

        // Check if already reviewed
        const existingReview = await prisma.reviews.findFirst({
            where: {
                user_id: session.userId,
                product_id: parseInt(productId)
            }
        });

        if (existingReview) {
            return NextResponse.json({ message: "You have already reviewed this product. You can edit your existing review." }, { status: 400 });
        }

        const review = await prisma.reviews.create({
            data: {
                user_id: session.userId,
                product_id: parseInt(productId),
                rating: parseInt(rating),
                comment,
            }
        });

        return NextResponse.json(review);
    } catch (error) {
        console.error("Create review error:", error);
        return NextResponse.json({ message: "Internal server error" }, { status: 500 });
    }
}
