"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, collection, query, where, getDocs, serverTimestamp } from "firebase/firestore";
import { getFirebaseAuth, db } from "@/lib/firebase/client";
import { APP_NAME } from "@/lib/constants";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [refCode, setRefCode] = useState("");
  const [referrerId, setReferrerId] = useState<string | null>(null);
  const [checkingRef, setCheckingRef] = useState(false);

  useEffect(() => {
    const code = searchParams.get("ref");
    if (code) {
      setRefCode(code);
      setCheckingRef(true);
      const checkCode = async () => {
        try {
          const q = query(collection(db, "referral_codes"), where("code", "==", code), where("isActive", "==", true));
          const querySnapshot = await getDocs(q);
          if (!querySnapshot.empty) {
            const referrerData = querySnapshot.docs[0].data();
            setReferrerId(referrerData.ownerId);
          } else {
            setRefCode("");
          }
        } catch (err) {
          console.error("Error al verificar código:", err);
        } finally {
          setCheckingRef(false);
        }
      };
      checkCode();
    }
  }, [searchParams]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const auth = getFirebaseAuth();
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        email: user.email,
        fullName: fullName,
        country: "ES",
        city: "",
        professionId: "",
        accountStatus: "active",
        referredByCode: refCode || null,
        referredBy: referrerId || null,
        createdAt: serverTimestamp(), // ✅ استخدام serverTimestamp
      });

      // إنشاء بروفايل عام مبدئي
      await setDoc(doc(db, "public_profiles", user.uid), {
        uid: user.uid,
        displayName: fullName,
        membershipStatus: "free",
        isDiscoverable: false,
      });

      router.push("/dashboard");
    } catch (err: any) {
      setError("Error al crear la cuenta. Verifica tus datos o intenta con otro correo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-12">
      <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl border border-gray-100">
        <div className="text-center">
          <Link href="/" className="text-3xl font-black text-brand-700 tracking-tighter">{APP_NAME}</Link>
          <p className="mt-2 text-sm text-gray-500">Crea tu cuenta gratis y empieza a destacar</p>
          {checkingRef && <p className="mt-2 text-sm text-gray-500">Verificando invitación...</p>}
          {refCode && !checkingRef && (
            <div className="mt-3 text-sm font-medium text-green-700 bg-green-50 border border-green-200 p-3 rounded-lg inline-block">
              🎉 ¡Invitación válida! Tendrás un 20% de descuento al suscribirte.
            </div>
          )}
        </div>
        
        {error && <div className="rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-600">{error}</div>}

        <form className="mt-8 space-y-5" onSubmit={handleRegister}>
          <div>
            <label className="block text-sm font-medium text-gray-700">Nombre completo</label>
            <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all" placeholder="Ej. Juan Pérez" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Correo electrónico</label>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all" placeholder="tu@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Contraseña</label>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full rounded-lg border border-gray-300 px-4 py-3 shadow-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500 focus:outline-none transition-all" placeholder="Mínimo 6 caracteres" />
          </div>
          <button type="submit" disabled={loading || checkingRef} className="w-full rounded-lg bg-brand-600 px-4 py-3 text-white font-semibold hover:bg-brand-700 transition-colors shadow-md disabled:opacity-50">
            {loading ? "Creando cuenta..." : "Crear cuenta"}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500">
          ¿Ya tienes cuenta?{" "}
          <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-500">Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center">Cargando...</div>}>
      <RegisterForm />
    </Suspense>
  );
}