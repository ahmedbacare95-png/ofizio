import { adminAuth } from "@/lib/firebase/admin";
import type { DecodedIdToken } from "firebase-admin/auth";

/**
 * يقرأ Authorization: Bearer <token> ويتحقق من Firebase ID Token.
 * يعيد null إذا لم يكن هناك توكن صالح.
 */
export async function getAuthenticatedUser(req: Request): Promise<DecodedIdToken | null> {
  const authHeader = req.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    return await adminAuth.verifyIdToken(token, /* checkRevoked */ true);
  } catch {
    return null;
  }
}

export function unauthorized() {
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}