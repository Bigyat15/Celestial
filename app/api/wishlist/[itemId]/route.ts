import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function DELETE(
    request: Request,
    context: { params: Promise<{ itemId: string }> }
) {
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


        const { itemId } = await context.params;
        const itemIdInt = parseInt(itemId, 10);

        if (isNaN(itemIdInt)) {
            return NextResponse.json({ message: "Invalid item ID" }, { status: 400 });
        }


        const wishlist = await prisma.wishlist.findUnique({
            where: { user_id: session.user.id },
        });

        if (!wishlist) {
            return NextResponse.json({ message: "Wishlist not found" }, { status: 404 });
        }


        await prisma.wishlist_items.deleteMany({
            where: {
                id: itemIdInt,
                wishlist_id: wishlist.id,
            },
        });

        return NextResponse.json({ message: "Item removed from wishlist" });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
}
