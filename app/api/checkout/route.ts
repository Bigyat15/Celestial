import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import { sendEmail, sendTemplatedEmail } from "@/lib/email";

export async function POST(request: Request) {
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

    if (!session || !session.user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const user = session.user;

    const body = await request.json();
    const { shippingAddress, paymentMethod, saveAddress, productId, quantity } = body;

    if (!shippingAddress || !paymentMethod) {
      return NextResponse.json(
        { message: "Shipping address and payment method are required" },
        { status: 400 },
      );
    }

    let cartItems: any[] = [];
    let cartId: number | null = null;

    if (productId) {
      // Buy Now flow
      const product = await prisma.product.findUnique({
        where: { id: productId },
      });

      if (!product) {
        return NextResponse.json({ message: "Product not found" }, { status: 404 });
      }

      cartItems = [{
        product,
        quantity: quantity || 1
      }];
    } else {
      // Regular cart flow
      const cart = await prisma.cart.findFirst({
        where: { user_id: user.id },
        include: {
          cart_items: {
            include: { product: true },
          },
        },
      });

      if (!cart || cart.cart_items.length === 0) {
        return NextResponse.json({ message: "Cart is empty" }, { status: 400 });
      }
      cartItems = cart.cart_items;
      cartId = cart.id;
    }

    let totalAmount = 0;
    for (const item of cartItems) {
      if (!item.product) continue;
      
      // Stock check
      if (item.product.stock < item.quantity) {
        return NextResponse.json(
          { message: `Insufficient stock for ${item.product.name}. Available: ${item.product.stock}` },
          { status: 400 }
        );
      }

      const price = parseFloat(item.product.price.replace(/[^0-9.]/g, ""));
      totalAmount += price * item.quantity;
    }

    const totalAmountStr = totalAmount.toFixed(2);

    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.orders.create({
        data: {
          user_id: user.id,
          total_amount: totalAmountStr,
          shipping_address: shippingAddress,
          payment_status: "pending",
          order_status: "processing",
        },
      });

      for (const item of cartItems) {
        if (!item.product) continue;
        await tx.order_items.create({
          data: {
            order_id: newOrder.id,
            product_id: item.product.id,
            quantity: item.quantity,
            price: item.product.price,
          },
        });

        await tx.product.update({
          where: { id: item.product.id },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      await tx.payment.create({
        data: {
          order_id: newOrder.id,
          payment_method: paymentMethod,
          amount: totalAmountStr,
          status: "pending",
        },
      });

      if (cartId) {
        await tx.cart_items.deleteMany({
          where: { cart_id: cartId },
        });
      }

      return newOrder;
    });

    if (saveAddress) {
      await prisma.user.update({
        where: { id: user.id },
        data: { address: shippingAddress },
      });
    }

    try {
      await sendTemplatedEmail({
        to: user.email,
        subject: `Order Confirmation - #${order.id}`,
        templateOptions: {
          greeting: `Hello ${user.name || "Customer"},`,
          content: `Thank you for your purchase! Your order <strong>#${order.id}</strong> has been successfully placed.<br/><br/><strong>Total Amount:</strong> Rs ${order.total_amount}`,
          disclaimer: "We will notify you once your order is shipped.",
        },
      });
    } catch (e) {
      console.error("Failed to send order confirmation email", e);
    }

    // Admin Notification
    try {
      const adminEmail = process.env.ADMIN_EMAIL || process.env.SMTP_USER || "acnapoon@gmail.com";
      await sendTemplatedEmail({
        to: adminEmail,
        subject: `New Order Received - #${order.id}`,
        templateOptions: {
          title: "New Order Alert",
          content: `
            A new order <strong>#${order.id}</strong> has been placed.<br/><br/>
            <strong>Customer:</strong> ${user.name || "N/A"} (${user.email})<br/>
            <strong>Total Amount:</strong> Rs ${order.total_amount}<br/>
            <strong>Shipping Address:</strong> ${order.shipping_address}
          `,
          disclaimer: "Please check the admin dashboard for details.",
        },
      });
    } catch (e) {
      console.error("Failed to send admin notification email", e);
    }


    return NextResponse.json({
      message: "Order placed successfully",
      orderId: order.id,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    return NextResponse.json(
      { message: "Something went wrong. Please try again." },
      { status: 500 },
    );
  }
}
