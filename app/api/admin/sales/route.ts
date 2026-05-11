import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { order_status } from "@/app/generated/prisma";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const startDate = searchParams.get("startDate");
        const endDate = searchParams.get("endDate");
        const status = searchParams.get("status");
        const search = searchParams.get("search") || "";

        let where: any = {};

        if (startDate && endDate) {
            where.created_at = {
                gte: new Date(startDate),
                lte: new Date(endDate),
            };
        }

        if (status && status !== "all") {
            where.order_status = status as order_status;
        }

        if (search) {
            const isNumeric = !isNaN(Number(search));
            where.OR = [
                { user: { name: { contains: search, mode: "insensitive" } } },
                { user: { email: { contains: search, mode: "insensitive" } } },
                { order_items: { some: { product: { name: { contains: search, mode: "insensitive" } } } } }
            ];
            if (isNumeric) {
                where.OR.push({ id: parseInt(search, 10) });
            }
        }

        const orders = await prisma.orders.findMany({
            where,
            include: {
                user: true,
                order_items: {
                    include: {
                        product: true,
                    },
                },
            },
            orderBy: {
                created_at: "desc",
            },
        });

        // Calculate summary stats
        const totalRevenue = orders.reduce((sum, order) => sum + parseFloat(order.total_amount), 0);
        const totalOrders = orders.length;
        const totalProductsSold = orders.reduce((sum, order) => 
            sum + order.order_items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
        );
        const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        return NextResponse.json({
            orders: orders.map(order => ({
                id: `#ORD-${order.id}`,
                customer: order.user?.name || "Guest Customer",
                email: order.user?.email || "N/A",
                products: order.order_items.map(item => item.product?.name).join(", "),
                quantity: order.order_items.reduce((sum, item) => sum + item.quantity, 0),
                amount: `Rs ${parseFloat(order.total_amount).toLocaleString()}`,
                date: new Date(order.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                }),
                status: order.order_status,
                statusColor: getStatusColor(order.order_status),
                raw_date: order.created_at,
            })),
            stats: {
                totalRevenue: `Rs ${totalRevenue.toLocaleString()}`,
                totalOrders,
                totalProductsSold,
                averageOrderValue: `Rs ${averageOrderValue.toLocaleString()}`,
            }
        });
    } catch (error) {
        console.error("Failed to fetch sales data:", error);
        return NextResponse.json({ error: "Failed to fetch sales data" }, { status: 500 });
    }
}

function getStatusColor(status: string) {
    switch (status) {
        case "delivered": return "bg-green-50 text-green-600 border border-green-100";
        case "shipped": return "bg-blue-50 text-blue-600 border border-blue-100";
        case "processing": return "bg-yellow-50 text-yellow-600 border border-yellow-100";
        case "pending": return "bg-orange-50 text-orange-600 border border-orange-100";
        case "cancelled": return "bg-red-50 text-red-600 border border-red-100";
        default: return "bg-gray-50 text-gray-600 border border-gray-100";
    }
}
