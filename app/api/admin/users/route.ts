import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { sendEmail, sendTemplatedEmail } from "@/lib/email";

export async function GET(request: Request) {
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

    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("query") || "";
    const role = searchParams.get("role") || "all";
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const where: any = {};

    if (query) {
      where.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { email: { contains: query, mode: "insensitive" } },
      ];
    }

    if (role !== "all") {
      where.role = role;
    }

    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { created_at: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          created_at: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    const now = new Date();
    const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const lastMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [totalUsers, activeUsers, newThisWeek] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: "Active" } }),
      prisma.user.count({ where: { created_at: { gte: lastWeek } } }),
    ]);

    const previousMonthCount = await prisma.user.count({
      where: { created_at: { lt: lastMonth } },
    });
    const growth =
      previousMonthCount === 0
        ? 100
        : ((totalUsers - previousMonthCount) / previousMonthCount) * 100;

    return NextResponse.json({
      users,
      pagination: {
        total: totalCount,
        page,
        limit,
        totalPages: Math.ceil(totalCount / limit),
      },
      stats: {
        totalUsers,
        activeUsers,
        newThisWeek,
        growth: growth.toFixed(1),
      },
    });
  } catch (error) {
    console.error("Admin Users GET Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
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

    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { userId, status } = await request.json();

    if (!userId || !status) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 },
      );
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    try {
      if (status === "Suspended") {
        await sendTemplatedEmail({
          to: updatedUser.email,
          subject: "Your Account has been Suspended",
          templateOptions: {
            greeting: `Hello ${updatedUser.name || "Customer"},`,
            content: "We are writing to inform you that your account on Celestial Beauty has been suspended by an administrator.",
            disclaimer: "If you believe this is a mistake or have any questions, please contact our support team.",
          },
        });
      } else if (status === "Active") {
        await sendTemplatedEmail({
          to: updatedUser.email,
          subject: "Account Activated - Celestial Beauty",
          templateOptions: {
            title: "Celestial Beauty",
            greeting: `Hello ${updatedUser.name || "Customer"},`,
            content: "We are pleased to inform you that your account on Celestial Beauty has been successfully activated. You can now access all our premium features and services.",
            button: {
              text: "Log In to Your Account",
              url: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}${updatedUser.role === "Admin" ? "/admin/login" : "/account/login"}`,
            },
            disclaimer: "You can now log in and continue enjoying our services. If you have any questions, please contact our support team.",
          },
        });
      }
    } catch (e) {
      console.error("Failed to send status update email", e);
    }

    return NextResponse.json({
      message: `User status updated to ${status}`,
      user: updatedUser,
    });
  } catch (error) {
    console.error("Admin Users PATCH Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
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

    if (!session || session.user.role !== "Admin") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const userId = parseInt(searchParams.get("userId") || "");

    if (!userId) {
      return NextResponse.json(
        { message: "User ID is required" },
        { status: 400 },
      );
    }

    if (userId === session.user.id) {
      return NextResponse.json(
        { message: "You cannot delete your own admin account" },
        { status: 400 },
      );
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    return NextResponse.json({ message: "User account deleted successfully" });
  } catch (error) {
    console.error("Admin Users DELETE Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
