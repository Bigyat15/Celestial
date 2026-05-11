import { NextResponse } from "next/server";
import { generateEsewaSignature, ESEWA_CONFIG } from "@/lib/esewa";
import prisma from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { orderId } = body;

    if (!orderId) {
      return NextResponse.json(
        { error: "Order ID is required" },
        { status: 400 },
      );
    }

    const order = await prisma.orders.findUnique({
      where: { id: parseInt(orderId) },
      include: { user: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const amount = order.total_amount;
    const transaction_uuid = `${order.id}-${Date.now()}`; // Ensure uniqueness
    const product_code = ESEWA_CONFIG.PRODUCT_CODE;

    const signed_field_names = "total_amount,transaction_uuid,product_code";
    const message = `total_amount=${amount},transaction_uuid=${transaction_uuid},product_code=${product_code}`;
    const signature = generateEsewaSignature(message);

    const formData = {
      amount: amount,
      failure_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/esewa/callback`,
      product_delivery_charge: "0",
      product_service_charge: "0",
      product_code: product_code,
      signature: signature,
      signed_field_names: signed_field_names,
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/payment/esewa/callback`,
      tax_amount: "0",
      total_amount: amount,
      transaction_uuid: transaction_uuid,
    };

    return NextResponse.json({
      formData,
      gatewayUrl: ESEWA_CONFIG.GATEWAY_URL,
    });
  } catch (error) {
    console.error("eSewa initiation error:", error);
    return NextResponse.json(
      { error: "Failed to initiate payment" },
      { status: 500 },
    );
  }
}
