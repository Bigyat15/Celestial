import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await prisma.session.findUnique({
      where: { token: sessionToken },
      include: { user: true },
    });

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }


    let wishlist = await prisma.wishlist.findUnique({
      where: { user_id: session.user.id },
      include: {
        items: {
          include: { product: { include: { categories: true } } },
          orderBy: { created_at: "desc" },
        },
      },
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: { user_id: session.user.id },
        include: {
          items: {
            include: { product: { include: { categories: true } } },
            orderBy: { created_at: "desc" },
          },
        },
      });
    }


    const items = wishlist.items.map((item) => ({
      id: item.id,
      productId: item.product_id,
      name: item.product.name,
      category:
        item.product.categories?.category_name?.toUpperCase() || "BEAUTY",
      price: item.product.price.startsWith("Rs")
        ? item.product.price
        : `Rs ${item.product.price}`,
      image: item.product.image_url || "/assets/placeholder.jpg",
    }));

    return NextResponse.json({ items });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}


export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await prisma.session.findUnique({
      where: { token: sessionToken },
      include: { user: true },
    });

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await request.json();

    if (!productId || typeof productId !== "number") {
      return NextResponse.json(
        { message: "Product ID is required" },
        { status: 400 },
      );
    }


    let wishlist = await prisma.wishlist.findUnique({
      where: { user_id: session.user.id },
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: { user_id: session.user.id },
      });
    }


    const existingItem = await prisma.wishlist_items.findUnique({
      where: {
        wishlist_id_product_id: {
          wishlist_id: wishlist.id,
          product_id: productId,
        },
      },
    });

    if (existingItem) {
      return NextResponse.json({
        message: "Already in wishlist",
        alreadyAdded: true,
      });
    }

    await prisma.wishlist_items.create({
      data: {
        wishlist_id: wishlist.id,
        product_id: productId,
      },
    });

    return NextResponse.json({ message: "Added to wishlist", success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const cookieStore = await cookies();
    const sessionToken = cookieStore.get("session")?.value;

    if (!sessionToken) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const session = await prisma.session.findUnique({
      where: { token: sessionToken },
      include: { user: true },
    });

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId } = await request.json();

    if (!productId || typeof productId !== "number") {
      return NextResponse.json(
        { message: "Product ID is required" },
        { status: 400 },
      );
    }

    const wishlist = await prisma.wishlist.findUnique({
      where: { user_id: session.user.id },
    });

    if (!wishlist) {
      return NextResponse.json({ message: "Wishlist not found" }, { status: 404 });
    }

    await prisma.wishlist_items.deleteMany({
      where: {
        wishlist_id: wishlist.id,
        product_id: productId,
      },
    });

    return NextResponse.json({ message: "Removed from wishlist", success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
