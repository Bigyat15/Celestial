import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { sendEmail, sendTemplatedEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { firstName, lastName, email, password, phone, address, dob } = body;

    if (!firstName || !lastName || !email || !password || !phone || !address || !dob) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 }
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 409 }
      );
    }

    const hashPassword = await bcrypt.hash(password, 12);

    const newUser = await prisma.user.create({
      data: {
        name: `${firstName} ${lastName}`,
        email,
        password: hashPassword,
        phone,
        address,
        dob: new Date(dob),
        status: "Pending",
      },
    });

    const token = crypto.randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        token,
        userId: newUser.id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
      },
    });

    const activationUrl = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/activate?token=${token}`;

    try {
      await sendTemplatedEmail({
        to: email,
        subject: "Activate your Celestial Beauty Account",
        templateOptions: {
          greeting: `Hello ${firstName},`,
          content: `Thank you for registering with Celestial Beauty! Please click the button below to activate your account:`,
          button: {
            text: "Activate Account",
            url: activationUrl,
          },
          disclaimer: "This link will expire in 24 hours.",
        },
      });
    } catch (e) {
      console.error("Failed to send activation email:", e);
    }

    return NextResponse.json({
      message: "User registered successfully",
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        password: newUser.password,
        address: newUser.address,
        dob: newUser.dob,
        role: newUser.role,
      },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
