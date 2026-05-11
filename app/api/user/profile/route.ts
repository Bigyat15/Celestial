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

export async function GET() {
    try {
        const user = await getUserFromSession();
        if (!user) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }


        const { password, ...userData } = user;
        return NextResponse.json(userData);
    } catch (error) {
        console.error("Profile GET Error:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

export async function PATCH(request: Request) {
    try {
        const user = await getUserFromSession();
        if (!user) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }

        const data = await request.json();
        const { name, email, phone, address, dob, image } = data;

        const updatedUser = await prisma.user.update({
            where: { id: user.id },
            data: {
                name,
                email,
                phone,
                address,
                dob: dob ? new Date(dob) : undefined,
                image,
            },
        });

        const { password, ...userData } = updatedUser;
        return NextResponse.json({ message: "Profile updated successfully", user: userData });
    } catch (error) {
        console.error("Profile PATCH Error:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        const user = await getUserFromSession();
        if (!user) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
        }


        await prisma.user.delete({
            where: { id: user.id },
        });


        const cookieStore = await cookies();
        cookieStore.delete("session");

        return NextResponse.json({ message: "Account deleted successfully" });
    } catch (error) {
        console.error("Profile DELETE Error:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}
