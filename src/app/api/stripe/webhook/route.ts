import { NextResponse } from "next/server";
import Stripe from "stripe";
import { adminDb } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

export const runtime = "nodejs";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2024-06-20",
});

// توليد رمز إحالة عشوائي من 6 أحرف وأرقام
function generateReferralCode(length = 6) {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

// استخراج Subscription ID من Invoice بشكل آمن (قد يكون string أو object أو null)
function getSubscriptionIdFromInvoice(invoice: Stripe.Invoice): string | null {
  const sub = (invoice as any).subscription;
  if (!sub) return null;
  return typeof sub === "string" ? sub : sub.id ?? null;
}

export async function GET() {
  return new NextResponse("Webhook endpoint is active.", { status: 200 });
}

export async function POST(req: Request) {
  console.log("\n🚀 --- [WEBHOOK TRIGGERED] ---");

  try {
    const rawBody = await req.text();
    const signature = req.headers.get("stripe-signature") as string;
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET as string;

    if (!signature || !webhookSecret) {
      return new NextResponse("Missing signature/secret", { status: 400 });
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
      console.log(`✅ Webhook verified. Type: ${event.type} | ID: ${event.id}`);
    } catch (err: any) {
      console.error(`❌ Signature verification failed: ${err.message}`);
      return new NextResponse(`Webhook Error: ${err.message}`, { status: 400 });
    }

    // ============================================================
    // Idempotency آمن ضد الـ race condition
    // ============================================================
    const eventRef = adminDb.collection("payment_events").doc(event.id);
    try {
      await eventRef.create({
        eventId: event.id,
        type: event.type,
        processed: false,
        receivedAt: FieldValue.serverTimestamp(),
      });
    } catch {
      // الوثيقة موجودة مسبقاً
      const snap = await eventRef.get();
      if (snap.data()?.processed === true) {
        console.log(`⏩ Event ${event.id} already processed. Skipping.`);
        return new NextResponse("Event already processed", { status: 200 });
      }
      // processed === false → محاولة سابقة فشلت، سيعيد Stripe المحاولة → نستمر
      console.log(`🔁 Retrying previously failed event: ${event.id}`);
    }

    // ============================================================
    // 1. نجاح الدفع الأولي (Checkout)
    // ============================================================
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.client_reference_id || session.metadata?.userId;
      const amountPaid = session.amount_total ? session.amount_total / 100 : 0;

      console.log(`👤 Processing checkout for user: ${userId}`);

      if (userId) {
        // 1.1 ترقية الملف الشخصي إلى احترافي
        await adminDb
          .collection("public_profiles")
          .doc(userId)
          .set({ membershipStatus: "professional" }, { merge: true });

        // 1.2 حفظ تفاصيل الاشتراك
        await adminDb
          .collection("subscriptions")
          .doc(userId)
          .set(
            {
              userId,
              planId: "professional_yearly",
              provider: "stripe",
              stripeCustomerId: session.customer as string,
              stripeSubscriptionId: session.subscription as string,
              status: "active",
              currentPeriodStart: FieldValue.serverTimestamp(),
              cancelAtPeriodEnd: false,
              autoRenew: true,
            },
            { merge: true }
          );

        // 1.3 توليد رمز الإحالة (إذا لم يكن موجوداً)
        const codeRef = adminDb.collection("referral_codes").doc(userId);
        const codeSnap = await codeRef.get();
        if (!codeSnap.exists) {
          const newReferralCode = generateReferralCode(6);
          await codeRef.set({
            ownerId: userId,
            code: newReferralCode,
            discountPercent: 20,
            isActive: true,
            createdAt: FieldValue.serverTimestamp(),
          });
          console.log(`🎁 Referral code generated: ${newReferralCode}`);
        }

        // 1.4 معالجة الإحالة والنقاط
        const userDoc = await adminDb.collection("users").doc(userId).get();
        const userData = userDoc.data();

        // ✅ فحص الإحالة الذاتية: referredBy يجب ألا يكون نفسه
        if (
          userData?.referredBy &&
          userData.referredBy !== userId &&
          userData?.referredByCode
        ) {
          const referrerId = userData.referredBy as string;
          const referralCodeUsed = userData.referredByCode as string;

          console.log(
            `🤝 Referral: ${referrerId} → ${userId} (code: ${referralCodeUsed})`
          );

          // ✅ IDs حتمية → آمنة ضد التكرار عند إعادة المحاولة
          const referralId = `${referrerId}_${userId}`;

          // أ. تسجيل الإحالة (create = يفشل إذا وُجدت → لا تكرار)
          try {
            await adminDb
              .collection("referrals")
              .doc(referralId)
              .create({
                referrerId,
                referredUserId: userId,
                referralCode: referralCodeUsed,
                discountAmount: 1.0,
                paidAmount: amountPaid,
                status: "qualified",
                createdAt: FieldValue.serverTimestamp(),
              });
          } catch {
            console.log(`⏩ Referral ${referralId} already exists, skipping.`);
          }

          // ب. إضافة 10 نقاط (create = يفشل إذا وُجدت → لا تكرار)
          try {
            await adminDb
              .collection("reward_ledger")
              .doc(referralId)
              .create({
                userId: referrerId,
                referralId: userId,
                points: 10,
                valueEUR: 0.5,
                type: "earned",
                status: "available",
                createdAt: FieldValue.serverTimestamp(),
              });
            console.log(`🌟 10 Points awarded to: ${referrerId}`);
          } catch {
            console.log(`⏩ Reward for ${referralId} already exists, skipping.`);
          }
        }

        console.log(`✅ User ${userId} upgraded to Professional.`);
      }
    }

    // ============================================================
    // 2. فشل التجديد → فترة سماح 7 أيام
    // ============================================================
    if (event.type === "invoice.payment_failed") {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = getSubscriptionIdFromInvoice(invoice);

      if (subscriptionId) {
        console.log(`💳 Payment failed for subscription: ${subscriptionId}`);
        const subsQuery = await adminDb
          .collection("subscriptions")
          .where("stripeSubscriptionId", "==", subscriptionId)
          .get();

        if (!subsQuery.empty) {
          const gracePeriodEndsAt = new Date();
          gracePeriodEndsAt.setDate(gracePeriodEndsAt.getDate() + 7);

          await adminDb
            .collection("subscriptions")
            .doc(subsQuery.docs[0].id)
            .set(
              { status: "past_due", gracePeriodEndsAt },
              { merge: true }
            );
          console.log(
            `⏳ Grace period set to: ${gracePeriodEndsAt.toISOString()}`
          );
        }
      }
    }

    // ============================================================
    // 3. نجاح أي فاتورة → إزالة فترة السماح + تنشيط
    // ============================================================
    if (event.type === "invoice.payment_succeeded") {
      const invoice = event.data.object as Stripe.Invoice;
      const subscriptionId = getSubscriptionIdFromInvoice(invoice);
      const billingReason = invoice.billing_reason;

      console.log(
        `✅ Invoice paid. Reason: ${billingReason} | Sub: ${subscriptionId}`
      );

      if (subscriptionId) {
        const subsQuery = await adminDb
          .collection("subscriptions")
          .where("stripeSubscriptionId", "==", subscriptionId)
          .get();

        if (!subsQuery.empty) {
          await adminDb
            .collection("subscriptions")
            .doc(subsQuery.docs[0].id)
            .set(
              {
                status: "active",
                gracePeriodEndsAt: FieldValue.delete(),
                currentPeriodStart: FieldValue.serverTimestamp(),
              },
              { merge: true }
            );
          console.log(`🔄 Subscription ${subscriptionId} renewed successfully.`);
        }
      }
    }

    // ============================================================
    // 4. إلغاء الاشتراك نهائياً → رجوع إلى Free
    // ============================================================
    if (event.type === "customer.subscription.deleted") {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(`❌ Subscription canceled: ${subscription.id}`);

      const subsQuery = await adminDb
        .collection("subscriptions")
        .where("stripeSubscriptionId", "==", subscription.id)
        .get();

      if (!subsQuery.empty) {
        const userId = subsQuery.docs[0].id;
        await adminDb
          .collection("subscriptions")
          .doc(userId)
          .set(
            {
              status: "canceled",
              autoRenew: false,
              cancelAtPeriodEnd: true,
            },
            { merge: true }
          );
        await adminDb
          .collection("public_profiles")
          .doc(userId)
          .set({ membershipStatus: "free" }, { merge: true });
        console.log(`📉 User ${userId} downgraded to Free.`);
      }
    }

    // ============================================================
    // 5. تحديث الاشتراك (إلغاء في نهاية الفترة / تغيير حالة)
    // ============================================================
    if (event.type === "customer.subscription.updated") {
      const subscription = event.data.object as Stripe.Subscription;
      console.log(
        `🔄 Subscription updated: ${subscription.id} | Status: ${subscription.status} | cancelAtPeriodEnd: ${subscription.cancel_at_period_end}`
      );

      const subsQuery = await adminDb
        .collection("subscriptions")
        .where("stripeSubscriptionId", "==", subscription.id)
        .get();

      if (!subsQuery.empty) {
        await adminDb
          .collection("subscriptions")
          .doc(subsQuery.docs[0].id)
          .set(
            {
              status: subscription.status,
              cancelAtPeriodEnd: subscription.cancel_at_period_end,
              autoRenew:
                !subscription.cancel_at_period_end &&
                subscription.status === "active",
            },
            { merge: true }
          );
      }
    }

    // ============================================================
    // ✅ وضع علامة "تمت المعالجة" في النهاية فقط
    // ============================================================
    await eventRef.update({
      processed: true,
      processedAt: FieldValue.serverTimestamp(),
    });

    return new NextResponse("Webhook received", { status: 200 });
  } catch (error: any) {
    console.error("❌ FATAL ERROR:", error.message);
    // نعيد 500 → Stripe سيعيد المحاولة تلقائياً
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}