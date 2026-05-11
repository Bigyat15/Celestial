import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendTemplatedEmail } from "@/lib/email";

export async function GET() {
  try {
    let contactInfo = await prisma.contact_info.findUnique({
      where: { id: 1 },
    });

    // Fallback if no data exists
    if (!contactInfo) {
      return NextResponse.json({
        address: "123 Beauty Lane, Glow City, GC 12345",
        email: "acnapoon@gmail.com",
        phone: "9814122281",
        whatsapp: null,
        facebook: null,
        instagram: null,
      });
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

// Handle contact form submission and notify admin
export async function POST(req: Request) {
  try {
    const { name, email, reason, topic, details } = await req.json();

    if (!name || !email || !reason || !topic || !details) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 },
      );
    }

    // 1. Fetch contact info or system settings to get the destination email address
    const [contactInfo, systemSettings] = await Promise.all([
      prisma.contact_info.findFirst({ where: { id: 1 } }),
      prisma.systemSettings.findFirst({ where: { id: 1 } }),
    ]);

    const supportEmail =
      contactInfo?.email ||
      systemSettings?.supportEmail ||
      "acnapoon@gmail.com";

    // 2. Send email notification to Admin
    try {
      await sendTemplatedEmail({
        to: supportEmail,
        subject: `New Contact Inquiry: ${topic}`,
        templateOptions: {
          title: "New Contact Form Submission",
          previewText: `New message from ${name}`,
          greeting: "Hello Admin,",
          content: `
                    A new enquiry has been submitted through the contact form.<br/><br/>
                    <strong>Name:</strong> ${name}<br/>
                    <strong>Email:</strong> ${email}<br/>
                    <strong>Reason:</strong> ${reason}<br/>
                    <strong>Topic:</strong> ${topic}<br/><br/>
                    <strong>Message:</strong><br/>
                    <blockquote>"${details}"</blockquote>
                `,
          disclaimer: "This message was sent from your website's contact form.",
        },
      });
    } catch (emailError) {
      console.error("Failed to send contact email:", emailError);
    }

    return NextResponse.json({ message: "Message sent successfully" });
  } catch (error) {
    console.error("Error processing contact form:", error);
    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
