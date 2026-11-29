"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState, Suspense } from "react";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";

function DashboardContent() {
  const { user, getIdToken } = useAuth();
  const searchParams = useSearchParams();
  
  const [stats, setStats] = useState({ projects: 0, referrals: 0, points: 0 });
  const [recentProjects, setRecentProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userName, setUserName] = useState("Profesional");
  const [usernameProfile, setUsernameProfile] = useState(""); 
  const [membershipStatus, setMembershipStatus] = useState<"free" | "professional">("free");
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (searchParams.get("success") === "true") {
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 5000);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      if (user.email) setUserName(user.email.split('@')[0]);

      const fetchData = async () => {
        try {
          const profileSnap = await getDoc(doc(db, "public_profiles", user.uid));
          if (profileSnap.exists()) {
            const profileData = profileSnap.data();
            setMembershipStatus(profileData.membershipStatus || "free");
            setUsernameProfile(profileData.username || ""); 
            if (profileData.displayName) setUserName(profileData.displayName);
          }

          const projSnap = await getDocs(query(collection(db, "projects"), where("ownerId", "==", user.uid)));
          const refSnap = await getDocs(query(collection(db, "referrals"), where("referrerId", "==", user.uid)));
          const ledgerSnap = await getDocs(query(collection(db, "reward_ledger"), where("userId", "==", user.uid)));
          
          let pts = 0;
          ledgerSnap.forEach(d => { if (d.data().type === "earned") pts += d.data().points; });

          setStats({ projects: projSnap.size, referrals: refSnap.size, points: pts });
          setRecentProjects(projSnap.docs.slice(0, 3).map(d => ({id: d.id, ...d.data()})));
        } catch (error) {
          console.error("Error fetching dashboard stats:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchData();
    }
  }, [user]);

  const handleUpgrade = async () => {
    setIsUpgrading(true);
    try {
      const token = await getIdToken();
      if (!token) return alert("Debes iniciar sesión primero.");

      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "Error al iniciar el pago");
    } catch (err) {
      alert("Error de conexión");
    } finally {
      setIsUpgrading(false);
    }
  };

  const handleVipCode = async () => {
    const code = prompt("Introduce tu código de invitación VIP:");
    if (!code) return;

    try {
      const token = await getIdToken();
      if (!token) return alert("Debes iniciar sesión primero.");

      const res = await fetch("/api/promo", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ code })
      });

      if (res.ok) {
        alert("¡Felicidades! Tu cuenta ha sido actualizada a PRO.");
        window.location.reload(); 
      } else {
        const data = await res.json();
        alert(data.error || "Código incorrecto.");
      }
    } catch (err) {
      alert("Error de conexión al validar el código.");
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500 font-medium">Cargando panel...</div>;

  return (
    <div className="space-y-6">
      {showSuccess && (
        <div className="bg-green-50 border border-green-200 text-green-800 px-4 py-3 rounded-xl flex items-center gap-3 shadow-sm">
          <span className="text-2xl">🎉</span>
          <div><p className="font-bold">¡Felicidades! Tu pago se ha procesado correctamente.</p></div>
        </div>
      )}

      <div className="bg-brand-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between relative overflow-hidden shadow-lg">
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-3xl font-bold">¡Hola de nuevo, {userName}! 👋</h2>
            {membershipStatus === "professional" && (
              <span className="bg-accent-500 text-brand-900 text-xs font-bold px-3 py-1 rounded-full shadow-sm">PRO 👑</span>
            )}
          </div>
          <p className="text-gray-300 mb-6 max-w-md">Gestiona tu perfil, sube tus trabajos y haz crecer tu red de contactos.</p>
          <div className="flex flex-wrap gap-3">
            <Link href="/dashboard/projects" className="bg-accent-500 text-brand-900 px-6 py-3 rounded-xl font-bold hover:bg-accent-400 transition shadow-md">
              Subir un trabajo +
            </Link>
            <Link 
              href={`/p/${usernameProfile || user?.uid}`}
              target="_blank"
              className="bg-white/10 text-white border border-white/20 px-6 py-3 rounded-xl font-bold hover:bg-white/20 transition flex items-center gap-2"
            >
              Ver mi perfil público ↗
            </Link>
          </div>
        </div>
      </div>

      {membershipStatus === "free" && (
        <div className="bg-white rounded-2xl p-6 border-2 border-brand-100 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="bg-brand-50 p-4 rounded-full text-3xl">🚀</div>
            <div>
              <h3 className="text-lg font-bold text-brand-900">Destaca con un perfil Profesional</h3>
              <p className="text-sm text-gray-500 max-w-md">Obtén un enlace único, código QR y aparece en los resultados de búsqueda por solo 5€ al año.</p>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 w-full md:w-auto">
            <button onClick={handleUpgrade} disabled={isUpgrading} className="w-full md:w-auto bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition shadow-md disabled:opacity-50">
              {isUpgrading ? "Procesando..." : "Hacerme Pro (5€/año)"}
            </button>
            <button 
              onClick={handleVipCode} 
              className="text-sm text-gray-500 hover:text-brand-600 underline font-medium"
            >
              ¿Tienes un código de invitación?
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Link href="/dashboard/projects" className="bg-white p-5 rounded-2xl border border-gray-100 text-center shadow-sm hover:shadow-md transition group">
          <span className="text-2xl group-hover:scale-110 transition block">💼</span>
          <p className="text-2xl font-black text-brand-900 mt-2">{stats.projects}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Mis Trabajos</p>
        </Link>
        <Link href="/dashboard/referrals" className="bg-white p-5 rounded-2xl border border-gray-100 text-center shadow-sm hover:shadow-md transition group">
          <span className="text-2xl group-hover:scale-110 transition block">👥</span>
          <p className="text-2xl font-black text-brand-900 mt-2">{stats.referrals}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Invitados</p>
        </Link>
        <Link href="/dashboard/referrals" className="bg-white p-5 rounded-2xl border border-gray-100 text-center shadow-sm hover:shadow-md transition group">
          <span className="text-2xl group-hover:scale-110 transition block">⭐</span>
          <p className="text-2xl font-black text-brand-900 mt-2">{stats.points}</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Puntos</p>
        </Link>
        <div className="bg-white p-5 rounded-2xl border border-gray-100 text-center shadow-sm">
          <span className="text-2xl block">💶</span>
          <p className="text-2xl font-black text-green-600 mt-2">{(stats.points * 0.05).toFixed(2)}€</p>
          <p className="text-xs text-gray-500 font-medium mt-1">Valor Est.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
        <div className="flex justify-between items-center mb-5">
          <h3 className="font-bold text-lg text-brand-900">Últimos trabajos subidos</h3>
          <Link href="/dashboard/projects" className="text-sm text-brand-600 font-semibold hover:underline">Ver todos &rarr;</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {recentProjects.length > 0 ? (
            recentProjects.map(p => (
              <div key={p.id} className="rounded-xl overflow-hidden border border-gray-100 group bg-white shadow-sm hover:shadow-md transition">
                <div className="h-36 bg-gray-100 relative overflow-hidden">
                  {p.imageUrl ? <Image src={p.imageUrl} alt={p.title || "Trabajo"} fill className="object-cover" /> : <div className="flex items-center justify-center h-full text-gray-400">Sin imagen</div>}
                </div>
                <div className="p-4 border-t border-gray-50">
                  <p className="text-sm font-bold truncate text-gray-800">{p.title}</p>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-3 text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
              <p className="text-gray-500 mb-2">Aún no has subido ningún trabajo.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardHome() {
  return (
    <Suspense fallback={<div className="text-center py-20">Cargando...</div>}>
      <DashboardContent />
    </Suspense>
  );
}