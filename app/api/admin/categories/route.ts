import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
    try {
        const categories = await prisma.categories.findMany({
            orderBy: {
                category_name: "asc",
            },
        });
        return NextResponse.json(categories);
    } catch (error) {
        console.error("Failed to fetch admin categories:", error);
        return NextResponse.json(
            { error: "Failed to fetch categories" },
            { status: 500 }
        );
    }
}
