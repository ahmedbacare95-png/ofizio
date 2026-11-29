import { NextResponse } from "next/server";
import { adminDb, adminAuth } from "@/lib/firebase/admin";
import { FieldValue } from "firebase-admin/firestore";

export async function POST(req: Request) {
  try {
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    
    const token = authHeader.slice(7);
    const decodedToken = await adminAuth.verifyIdToken(token);
    const userId = decodedToken.uid;

    const { code } = await req.json();
    const secretCode = process.env.SECRET_VIP_CODE;

    if (!code || code !== secretCode) {
      return NextResponse.json({ error: "Código inválido" }, { status: 400 });
    }

    // ترقية المستخدم في قاعدة البيانات
    await adminDb.collection("public_profiles").doc(userId).set(
      { membershipStatus: "professional" }, 
      { merge: true }
    );
    
    await adminDb.collection("subscriptions").doc(userId).set({
      userId,
      planId: "professional_vip",
      provider: "promo_code",
      status: "active",
      currentPeriodStart: FieldValue.serverTimestamp(),
      autoRenew: false, 
    }, { merge: true });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error procesando código VIP:", error);
    return NextResponse.json({ error: "Error interno del servidor" }, { status: 500 });
  }
}