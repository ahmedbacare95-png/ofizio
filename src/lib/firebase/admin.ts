import { getApps, initializeApp, cert, type App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getStorage } from "firebase-admin/storage";

function getAdminApp(): App {
  if (getApps().length > 0) return getApps()[0];
  
  const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64;
  if (!b64) throw new Error("❌ FIREBASE_SERVICE_ACCOUNT_B64 is missing");
  
  // فك تشفير النص وتحويله إلى كائن JSON
  const jsonString = Buffer.from(b64, 'base64').toString('utf-8');
  const credentials = JSON.parse(jsonString);
  
  console.log("🔄 Initializing Firebase Admin via Base64...");
  return initializeApp({
    credential: cert(credentials),
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  });
}

const adminApp = getAdminApp();
export const adminDb = getFirestore(adminApp);
export const adminAuth = getAuth(adminApp);
export const adminStorage = getStorage(adminApp);