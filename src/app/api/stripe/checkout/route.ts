import { NextResponse } from "next/server";
import Stripe from "stripe";
import { adminDb, adminAuth } from "@/lib/firebase/admin";

export const runtime = "nodejs";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2024-06-20",
});

export async function POST(req: Request) {
  try {
    // 1. التحقق من الهوية
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const token = authHeader.slice(7);
    
    let decodedToken;
    try {
      decodedToken = await adminAuth.verifyIdToken(token);
    } catch {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    const userId = decodedToken.uid;
    const email = decodedToken.email;

    // 2. منع المستخدم من الدفع إذا كان مشتركاً بالفعل
    const subSnap = await adminDb.collection("subscriptions").doc(userId).get();
    const sub = subSnap.data();
    if (sub?.status === "active" || sub?.status === "past_due") {
      return NextResponse.json({ error: "Ya tienes una suscripción activa" }, { status: 409 });
    }

    // 3. التحقق من كود الإحالة للحصول على الخصم
    const discounts: Stripe.Checkout.SessionCreateParams.Discount[] = [];
    const userSnap = await adminDb.collection("users").doc(userId).get();
    const userData = userSnap.data();

    if (userData?.referredBy && userData.referredBy !== userId && userData?.referredByCode) {
      const codeSnap = await adminDb.collection("referral_codes").doc(userData.referredBy as string).get();
      if (codeSnap.exists && codeSnap.data()?.isActive === true) {
        discounts.push({ coupon: process.env.STRIPE_REFERRAL_COUPON_ID as string });
      }
    }

    // 4. إنشاء جلسة الدفع
    const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL!;
    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      payment_method_types: ["card"],
      customer_email: email,
      client_reference_id: userId,
      line_items: [
        { price: process.env.STRIPE_PROFESSIONAL_PRICE_ID as string, quantity: 1 },
      ],
      discounts: discounts.length > 0 ? discounts : undefined,
      success_url: `${origin}/dashboard?success=true`,
      cancel_url: `${origin}/dashboard?canceled=true`,
      metadata: { userId },
      subscription_data: { metadata: { userId } },
    });

    return NextResponse.json({ url: session.url });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Unknown error";
    console.error("[stripe/checkout] error:", message);
    return NextResponse.json({ error: "Error al procesar el pago" }, { status: 500 });
  }
}