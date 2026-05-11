import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { randomUUID } from "crypto";
import { sendPasswordResetEmail } from "@/lib/mail";

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json(
        { message: "Email is required" },
        { status: 400 },
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user || user.role?.toLowerCase() !== "admin") {
      return NextResponse.json({
        message: "If an admin account exists, instructions have been sent.",
      });
    }

    const token = randomUUID();
    const expiresAt = new Date(Date.now() + 1 * 60 * 60 * 1000); // 1 hour expiry

    await prisma.verificationToken.upsert({
      where: { userId: user.id },
      update: {
        token,
        expiresAt,
      },
      create: {
        token,
        userId: user.id,
        expiresAt,
      },
    });

    const resetUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/admin/reset-password/${token}`;

    await sendPasswordResetEmail(email, resetUrl);

    return NextResponse.json({
      message: "If an admin account exists, instructions have been sent.",
      debug_link: process.env.NODE_ENV === "development" ? resetUrl : undefined,
    });
  } catch (error) {
    console.error("Admin Recovery Error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
