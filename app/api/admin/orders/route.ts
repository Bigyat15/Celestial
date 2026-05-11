import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get("search") || "";
        const status = searchParams.get("status") || "all";
        const page = parseInt(searchParams.get("page") || "1", 10);
        const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);
        const skip = (page - 1) * pageSize;

        const where: any = {};

        if (search) {
            // Check if search might be an order ID (handle #ORD-1 prefix)
            const cleanSearch = search.replace(/#ORD-?/i, "").replace(/#/g, "").trim();
            const searchId = parseInt(cleanSearch, 10);
            const isNumericId = !isNaN(searchId) && /^\d+$/.test(cleanSearch);

            where.OR = [
                { user: { name: { contains: search, mode: "insensitive" } } },
                { user: { email: { contains: search, mode: "insensitive" } } },
            ];

            if (isNumericId) {
                where.OR.push({ id: searchId });
            }
        }

        if (status && status !== "all") {
            where.order_status = status;
        }

        const [orders, total, pendingCount, processingCount, cancelledCount] = await Promise.all([
            prisma.orders.findMany({
                where,
                include: {
                    user: {
                        select: {
                            name: true,
                            email: true,
                        },
                    },
                    order_items: {
                        include: {
                            product: {
                                select: {
                                    name: true,
                                },
                            },
                        },
                    },
                },
                orderBy: {
                    created_at: "desc",
                },
                skip,
                take: pageSize,
            }),
            prisma.orders.count({ where }),
            prisma.orders.count({ where: { order_status: "pending" } }),
            prisma.orders.count({ where: { order_status: "processing" } }),
            prisma.orders.count({ where: { order_status: "cancelled" } }),
        ]);

        return NextResponse.json({
            orders,
            total,
            stats: {
                pending: pendingCount,
                processing: processingCount,
                cancelled: cancelledCount
            }
        });
    } catch (error) {
        console.error("Failed to fetch admin orders:", error);
        return NextResponse.json(
            { error: "Failed to fetch orders" },
            { status: 500 }
        );
    }
}
