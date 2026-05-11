import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendTemplatedEmail } from "@/lib/email";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return NextResponse.json({ message: "Missing token" }, { status: 400 });
  }

  try {
    const activationToken = await prisma.verificationToken.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!activationToken) {
      return NextResponse.json(
        { message: "Invalid or already used token" },
        { status: 400 },
      );
    }

    if (new Date() > activationToken.expiresAt) {
      await prisma.verificationToken.delete({
        where: { id: activationToken.id },
      });
      return NextResponse.json(
        { message: "Activation token has expired. Please register again." },
        { status: 400 },
      );
    }

    // Activate user
    await prisma.user.update({
      where: { id: activationToken.userId },
      data: { status: "Active" },
    });

    // Delete token once used
    await prisma.verificationToken.delete({
      where: { id: activationToken.id },
    });

    try {
      await sendTemplatedEmail({
        to: activationToken.user.email,
        subject: "Account Activated - Celestial Beauty",
        templateOptions: {
          title: "Celestial Beauty",
          greeting: `Hello ${activationToken.user.name || "Customer"},`,
          content: "Welcome to Celestial Beauty! Your account has been successfully activated. You can now access all our premium features and services.",
          button: {
            text: "Log In to Your Account",
            url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/account/login`,
          },
          disclaimer: "You can now log in and begin your journey with us. If you have any questions, please contact our support team.",
        },
      });
    } catch (e) {
      console.error("Failed to send activation email:", e);
    }

    return NextResponse.redirect(
      new URL("/account/login?activated=true", request.url),
    );
  } catch (error) {
    console.error("Activation error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
