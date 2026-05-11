import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { writeFile } from "fs/promises";
import path from "path";


export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const search = searchParams.get("search") || "";
        const categoryId = searchParams.get("category");
        const page = parseInt(searchParams.get("page") || "1", 10);
        const pageSize = parseInt(searchParams.get("pageSize") || "10", 10);
        const skip = (page - 1) * pageSize;

        const where: any = {};

        if (search) {
            where.OR = [
                { name: { contains: search, mode: "insensitive" } },
                { description: { contains: search, mode: "insensitive" } },
                { slug: { contains: search, mode: "insensitive" } },
            ];
        }

        if (categoryId && categoryId !== "all") {
            where.category_id = parseInt(categoryId, 10);
        }

        const [products, total] = await Promise.all([
            prisma.product.findMany({
                where,
                include: {
                    categories: true,
                },
                orderBy: {
                    created_at: "desc",
                },
                skip,
                take: pageSize,
            }),
            prisma.product.count({ where }),
        ]);

        return NextResponse.json({ products, total });
    } catch (error) {
        console.error("Failed to fetch admin products:", error);
        return NextResponse.json(
            { error: "Failed to fetch products" },
            { status: 500 }
        );
    }
}

export async function POST(req: Request) {
    try {
        const formData = await req.formData();

        const name = formData.get("name") as string;
        const slug = formData.get("slug") as string;
        const description = formData.get("description") as string;
        const price = formData.get("price") as string;
        const stock = formData.get("stock") as string;
        const category_id = formData.get("category_id") as string;
        const skin_tone = formData.getAll("skin_tone") as string[];
        const skin_type = formData.getAll("skin_type") as string[];
        const imageFile = formData.get("image") as File | null;

        let image_url = formData.get("image_url") as string | null;

        if (imageFile && imageFile.size > 0) {
            const bytes = await imageFile.arrayBuffer();
            const buffer = Buffer.from(bytes);

            const filename = Date.now() + "_" + imageFile.name.replace(/\s+/g, "_");
            const uploadPath = path.join(process.cwd(), "public", "uploads", filename);

            await writeFile(uploadPath, buffer);
            image_url = `/uploads/${filename}`;
        }

        const stockNum = parseInt(stock, 10) || 0;
        const finalStock = Math.max(0, stockNum);

        const product = await prisma.product.create({
            data: {
                name: name || "Unnamed Product",
                slug: slug || `product-${Date.now()}`,
                description: description || "",
                price: price || "0",
                stock: finalStock,
                category_id: category_id ? parseInt(category_id, 10) : null,
                image_url: image_url || "",
                skin_tone: skin_tone || [],
                skin_type: skin_type || [],
            },
        });
        return NextResponse.json(product);
    } catch (error) {
        console.error("Failed to create product:", error);
        return NextResponse.json(
            { error: "Failed to create product" },
            { status: 500 }
        );
    }
}
