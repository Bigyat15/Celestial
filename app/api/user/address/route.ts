import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

async function getUserFromSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get("session")?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: true },
  });

  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

export async function GET(request: Request) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (id) {
      const address = await prisma.address.findUnique({
        where: { id: parseInt(id), user_id: user.id },
      });
      if (!address)
        return NextResponse.json(
          { message: "Address not found" },
          { status: 404 },
        );
      return NextResponse.json(address);
    }

    const addresses = await prisma.address.findMany({
      where: { user_id: user.id },
      orderBy: { created_at: "desc" },
    });

    return NextResponse.json(addresses);
  } catch (error) {
    console.error("Address GET Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const {
      title,
      street,
      city,
      state,
      country,
      zip,
      phone,
      isDefaultShipping,
      isDefaultBilling,
    } = data;

    if (isDefaultShipping) {
      await prisma.address.updateMany({
        where: { user_id: user.id, isDefaultShipping: true },
        data: { isDefaultShipping: false },
      });
    }
    if (isDefaultBilling) {
      await prisma.address.updateMany({
        where: { user_id: user.id, isDefaultBilling: true },
        data: { isDefaultBilling: false },
      });
    }

    const newAddress = await prisma.address.create({
      data: {
        user_id: user.id,
        title,
        street,
        city,
        state,
        country,
        zip,
        phone,
        isDefaultShipping: !!isDefaultShipping,
        isDefaultBilling: !!isDefaultBilling,
      },
    });

    return NextResponse.json(newAddress, { status: 201 });
  } catch (error) {
    console.error("Address POST Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const data = await request.json();
    const {
      id,
      title,
      street,
      city,
      state,
      country,
      zip,
      phone,
      isDefaultShipping,
      isDefaultBilling,
      setAsDefault,
    } = data;

    if (!id)
      return NextResponse.json(
        { message: "Address ID is required" },
        { status: 400 },
      );

    if (setAsDefault) {
      if (setAsDefault === "shipping") {
        await prisma.address.updateMany({
          where: { user_id: user.id, isDefaultShipping: true },
          data: { isDefaultShipping: false },
        });
        await prisma.address.update({
          where: { id: parseInt(id) },
          data: { isDefaultShipping: true },
        });
      } else if (setAsDefault === "billing") {
        await prisma.address.updateMany({
          where: { user_id: user.id, isDefaultBilling: true },
          data: { isDefaultBilling: false },
        });
        await prisma.address.update({
          where: { id: parseInt(id) },
          data: { isDefaultBilling: true },
        });
      }
      return NextResponse.json({ message: "Default address updated" });
    }

    const updatedAddress = await prisma.address.update({
      where: { id: parseInt(id), user_id: user.id },
      data: {
        title,
        street,
        city,
        state,
        country,
        zip,
        phone,
        isDefaultShipping:
          isDefaultShipping !== undefined ? !!isDefaultShipping : undefined,
        isDefaultBilling:
          isDefaultBilling !== undefined ? !!isDefaultBilling : undefined,
      },
    });

    return NextResponse.json(updatedAddress);
  } catch (error) {
    console.error("Address PATCH Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const user = await getUserFromSession();
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id)
      return NextResponse.json(
        { message: "Address ID is required" },
        { status: 400 },
      );

    await prisma.address.delete({
      where: { id: parseInt(id), user_id: user.id },
    });

    return NextResponse.json({ message: "Address deleted successfully" });
  } catch (error) {
    console.error("Address DELETE Error:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
