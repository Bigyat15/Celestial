import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

async function getUserFromSession(req: Request) {
  const cookie = req.headers.get("cookie") ?? "";
  const match = cookie.match(/session=([^;]+)/);
  if (!match) return null;
  const token = match[1];

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt < new Date()) return null;

  return session.user;
}

export async function PUT(req: Request) {
  try {
    const user = await getUserFromSession(req);
    if (!user)
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { cartItemId, quantity } = await req.json();

    if (quantity === 0) {
      await prisma.cart_items.delete({
        where: { id: cartItemId },
      });

      return NextResponse.json({ deleted: true });
    }

    await prisma.cart_items.update({
      where: { id: cartItemId },
      data: { quantity },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Cart Update Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
