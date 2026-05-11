import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import prisma from "@/lib/prisma";
import { sendTemplatedEmail } from "@/lib/email";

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

export async function GET(req: Request) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const userIdQuery = searchParams.get("userId");

    let chatRoom;
    let targetUserId = 0;

    // Admin can request any user's chat room
    if (user?.role === "Admin" && userIdQuery) {
      targetUserId = Number(userIdQuery);
    } else {
      targetUserId = Number(user.id);
    }

    if (!targetUserId) {
      return NextResponse.json({ error: "Invalid user ID" }, { status: 400 });
    }

    chatRoom = await prisma.chat_room.findUnique({
      where: { user_id: targetUserId },
      include: {
        messages: {
          orderBy: { created_at: "asc" },
        },
      },
    });

    if (!chatRoom) {
      chatRoom = await prisma.chat_room.create({
        data: {
          user_id: targetUserId,
        },
        include: {
          messages: true,
        },
      });
    }

    return NextResponse.json({ chatRoom });
  } catch (error) {
    console.error("Error fetching chat session:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const user = await getUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { roomId, content, senderType } = await req.json();

    if (!roomId || !content || !senderType) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const message = await prisma.chat_message.create({
      data: {
        chat_room_id: Number(roomId),
        content: content,
        sender_type: senderType,
      },
    });

    await prisma.chat_room.update({
      where: { id: Number(roomId) },
      data: { updated_at: new Date() },
    });

    // Send Email Notification
    try {
      // 1. Fetch room info to get customer details
      const chatRoom = await prisma.chat_room.findUnique({
        where: { id: Number(roomId) },
        include: { user: true },
      });

      // 2. Fetch system settings to get support email
      const systemSettings = await prisma.systemSettings.findFirst({
        where: { id: 1 },
      });

      const supportEmail =
        systemSettings?.supportEmail || "support@celestialbeauty.com";
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

      if (senderType === "Admin" && chatRoom?.user?.email) {
        // To Customer
        await sendTemplatedEmail({
          to: chatRoom.user.email,
          subject: "New message from Celestial Beauty Support",
          templateOptions: {
            title: "Celestial Beauty Support",
            previewText: "You have a new message from our support team.",
            greeting: `Hello ${chatRoom.user.name || "valued customer"},`,
            content: `Our support team has sent you a new message regarding your inquiry: <br/><br/><blockquote>"${content}"</blockquote>`,
            button: {
              text: "View Message & Reply",
              url: `${appUrl}/user/chat`,
            },
            disclaimer:
              "You are receiving this because you initiated a chat with our support team.",
          },
        });
      } else if (senderType === "Customer") {
        // To Admin
        await sendTemplatedEmail({
          to: supportEmail,
          subject: `New Message from ${chatRoom?.user?.name || "Customer"}`,
          templateOptions: {
            title: "Support Inquiry Received",
            previewText: `New message from ${chatRoom?.user?.name || "Customer"}`,
            greeting: "Hello Admin,",
            content: `A customer has sent a new message to support.<br/><br/>
                                 <strong>Customer:</strong> ${chatRoom?.user?.name || "N/A"}<br/>
                                 <strong>Email:</strong> ${chatRoom?.user?.email || "N/A"}<br/>
                                 <strong>Message:</strong><br/>
                                 <blockquote>"${content}"</blockquote>`,
            button: {
              text: "Go to Admin Chat",
              url: `${appUrl}/admin/chat?roomId=${roomId}`,
            },
          },
        });
      }
    } catch (emailError) {
      console.error("Failed to send chat email notification:", emailError);
    }

    return NextResponse.json({ message });
  } catch (error) {
    console.error("Error saving chat message:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
