import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendEmail, sendTemplatedEmail } from "@/lib/email";

export async function GET(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const numericId = parseInt(id, 10);

        const order = await prisma.orders.findUnique({
            where: { id: numericId },
            include: {
                user: {
                    select: {
                        name: true,
                        email: true,
                        phone: true,
                        address: true,
                    },
                },
                order_items: {
                    include: {
                        product: true,
                    },
                },
                payment: true,
            },
        });

        if (!order) {
            return NextResponse.json({ error: "Order not found" }, { status: 404 });
        }

        return NextResponse.json(order);
    } catch (error) {
        console.error("Failed to fetch order details:", error);
        return NextResponse.json(
            { error: "Failed to fetch order details" },
            { status: 500 }
        );
    }
}

export async function PATCH(
    req: Request,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const numericId = parseInt(id, 10);
        const body = await req.json();
        const { order_status, payment_status } = body;

        const updatedOrder = await prisma.orders.update({
            where: { id: numericId },
            data: {
                ...(order_status && { order_status }),
                ...(payment_status && { payment_status }),
            },
            include: { user: true }
        });

        try {
            if (order_status && updatedOrder.user) {
                await sendTemplatedEmail({
                    to: updatedOrder.user.email,
                    subject: `Update on your Order #${updatedOrder.id}`,
                    templateOptions: {
                        greeting: `Hello ${updatedOrder.user.name || "Customer"},`,
                        content: `The status of your order <strong>#${updatedOrder.id}</strong> has been updated to: <strong>${order_status}</strong>.`,
                        disclaimer: "Thank you for shopping with Celestial Beauty!",
                    },
                });
            }
        } catch (e) {
            console.error("Failed to send order status email", e);
        }

        return NextResponse.json(updatedOrder);
    } catch (error) {
        console.error("Failed to update order:", error);
        return NextResponse.json(
            { error: "Failed to update order" },
            { status: 500 }
        );
    }
}
