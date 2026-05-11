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

export async function GET(req: Request) {
  try {
    const user = await getUserFromSession(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const cart = await prisma.cart.findFirst({
      where: { user_id: user.id },
      include: {
        cart_items: {
          include: {
            product: true,
          },
        },
      },
    });

    return NextResponse.json({
      ...(cart ? {
        ...cart,
        cart_items: cart.cart_items.filter(item => item.product !== null)
      } : { cart_items: [] }),
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
      }
    });
  } catch (error) {
    console.error("Cart GET Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const user = await getUserFromSession(req);
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { productId } = await req.json();

  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  if (product.stock <= 0) {
    return NextResponse.json({ error: "Product is out of stock" }, { status: 400 });
  }

  let cart = await prisma.cart.findFirst({
    where: { user_id: user.id },
  });

  if (!cart) {
    cart = await prisma.cart.create({
      data: { user_id: user.id },
    });
  }

  const existing = await prisma.cart_items.findFirst({
    where: {
      cart_id: cart.id,
      product_id: productId,
    },
  });

  if (existing) {
    if (product.stock <= existing.quantity) {
      return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });
    }
    await prisma.cart_items.update({
      where: { id: existing.id },
      data: { quantity: existing.quantity + 1 },
    });
  } else {
    await prisma.cart_items.create({
      data: {
        cart_id: cart.id,
        product_id: productId,
        quantity: 1,
      },
    });
  }

  return NextResponse.json({ success: true });
}
