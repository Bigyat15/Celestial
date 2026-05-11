import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    let contactInfo = await prisma.contact_info.findUnique({
      where: { id: 1 },
    });

    if (!contactInfo) {
      contactInfo = {
        id: 1,
        address: "123 Beauty Lane, Glow City, GC 12345",
        email: "hello@celestialbeauty.com",
        phone: "+1 (555) 000-0000",
        whatsapp: null,
        facebook: null,
        instagram: null,
        updatedAt: new Date(),
      };
    }

    return NextResponse.json(contactInfo);
  } catch (error) {
    console.error("Error fetching contact info:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const data = await request.json();

    const contactInfo = await prisma.contact_info.upsert({
      where: { id: 1 },
      update: {
        address: data.address,
        email: data.email,
        phone: data.phone,
        whatsapp: data.whatsapp,
        facebook: data.facebook,
        instagram: data.instagram,
      },
      create: {
        id: 1,
        address: data.address,
        email: data.email,
        phone: data.phone,
        whatsapp: data.whatsapp,
        facebook: data.facebook,
        instagram: data.instagram,
      },
    });

    return NextResponse.json(contactInfo);
  } catch (error) {
    console.error("Error updating contact info:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
