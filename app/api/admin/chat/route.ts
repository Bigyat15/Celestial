import { NextResponse } from 'next/server';
import { cookies } from "next/headers";
import prisma from '@/lib/prisma';

async function getUser() {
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
    const user = await getUser();
    if (!user || user.role !== 'Admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rooms = await prisma.chat_room.findMany({
      include: {
        user: {
            select: { name: true, email: true }
        },
        messages: {
            orderBy: { created_at: 'asc' },
        },
      },
      orderBy: { updated_at: 'desc' }
    });

    return NextResponse.json({ rooms });
  } catch (error) {
    console.error('Error fetching chat rooms:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
