import { NextResponse } from "next/server";
import { verifyEsewaSignature } from "@/lib/esewa";
import prisma from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const dataStr = searchParams.get("data");

    if (!dataStr) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/payment-status?status=error&message=No data received`,
      );
    }

    const decodedData = JSON.parse(
      Buffer.from(dataStr, "base64").toString("utf-8"),
    );

    // Verify signature
    const isValid = verifyEsewaSignature(decodedData);

    if (!isValid) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/payment-status?status=error&message=Signature verification failed`,
      );
    }

    const { status, total_amount, transaction_uuid, transaction_code } =
      decodedData;
    const orderId = parseInt(transaction_uuid.split("-")[0]);

    if (status === "COMPLETE") {
      // Update order and payment status
      await prisma.$transaction([
        prisma.orders.update({
          where: { id: orderId },
          data: {
            payment_status: "paid",
            order_status: "processing",
          },
        }),
        prisma.payment.create({
          data: {
            order_id: orderId,
            payment_method: "eSewa",
            amount: total_amount.toString(),
            status: "success",
          },
        }),
      ]);

      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/user/orders?status=success&orderId=${orderId}`,
      );
    } else {
      // Update order status to failed
      await prisma.orders.update({
        where: { id: orderId },
        data: {
          payment_status: "failed",
        },
      });

      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/user/orders?status=failed&orderId=${orderId}`,
      );
    }
  } catch (error) {
    console.error("eSewa callback error:", error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/payment-status?status=error&message=Internal server error`,
    );
  }
}
