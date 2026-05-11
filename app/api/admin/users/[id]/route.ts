import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const userId = parseInt(id);

    if (isNaN(userId)) {
      return NextResponse.json({ message: "Invalid User ID" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        orders: {
          orderBy: { created_at: "desc" },
          take: 5,
        },
        addresses: true,
        cart: {
          include: {
            cart_items: {
              include: {
                product: true,
              },
            },
          },
        },
        wishlist: {
          include: {
            items: {
              include: {
                product: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Calculate user stats
    const totalSpent = user.orders.reduce(
      (acc, order) => acc + parseFloat(order.total_amount),
      0
    );
    const orderCount = await prisma.orders.count({
      where: { user_id: userId },
    });

    return NextResponse.json({
      ...user,
      stats: {
        totalSpent,
        orderCount,
      },
    });
  } catch (error) {
    console.error("Error fetching user details:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
