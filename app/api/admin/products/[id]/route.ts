import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { writeFile } from "fs/promises";
import path from "path";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const numericId = parseInt(id, 10);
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
      const uploadPath = path.join(
        process.cwd(),
        "public",
        "uploads",
        filename,
      );

      await writeFile(uploadPath, buffer);
      image_url = `/uploads/${filename}`;
    }

    const updatedProduct = await prisma.product.update({
      where: { id: numericId },
      data: {
        name: name || undefined,
        price: price || undefined,
        slug: slug || undefined,
        description: description ?? undefined,
        category_id: category_id ? parseInt(category_id, 10) : null,
        image_url: image_url ?? undefined,
        stock: stock !== null ? Math.max(0, parseInt(stock, 10) || 0) : undefined,
        skin_tone: skin_tone || [],
        skin_type: skin_type || [],
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Failed to update product:", error);
    return NextResponse.json(
      { error: "Failed to update product" },
      { status: 500 },
    );
  }
}

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const numericId = parseInt(id, 10);
    const body = await req.json();

    const updatedProduct = await prisma.product.update({
      where: { id: numericId },
      data: {
        stock: Math.max(0, parseInt(String(body.stock), 10) || 0),
      },
    });

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("Failed to patch product:", error);
    return NextResponse.json(
      { error: "Failed to patch product" },
      { status: 500 },
    );
  }
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const numericId = parseInt(id, 10);

    await prisma.product.delete({
      where: { id: numericId },
    });

    return NextResponse.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Failed to delete product:", error);
    return NextResponse.json(
      { error: "Failed to delete product" },
      { status: 500 },
    );
  }
}
