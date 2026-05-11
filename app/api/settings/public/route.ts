import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET  Fetch public store branding settings
export async function GET() {
  try {
    let settings = await prisma.systemSettings.findUnique({
      where: { id: 1 },
    });

    // Fallback if no data exists
    if (!settings) {
      settings = await prisma.systemSettings.create({
        data: { id: 1 },
      });
    }

    return NextResponse.json(settings);
  } catch (error) {
    console.error("Fetch Public Settings Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 }
    );
  }
}
