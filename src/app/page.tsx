"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { PROFESSIONS_DATA } from "@/lib/professions";
import { APP_NAME, PROFESSIONAL_PRICE_EUR } from "@/lib/constants";
import PublicNavbar from "@/components/PublicNavbar";
import { collection, query, where, getDocs, limit, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { useAuth } from "@/contexts/AuthContext"; // ✅ استيراد حالة المستخدم

export default function Home() {
  const router = useRouter();
  const { user } = useAuth(); // ✅ جلب المستخدم الحالي
  const [searchTerm, setSearchTerm] = useState("");
  const [featuredPros, setFeaturedPros] = useState<any[]>([]);
  const [membershipStatus, setMembershipStatus] = useState<"free" | "professional">("free"); // ✅ حالة العضوية

  // كروت احتياطية
  const fallbackPros = [
    { id: "1", displayName: "José García", professionId: "carpintero", city: "Lleida", username: "jose-garcia" },
    { id: "2", displayName: "María López", professionId: "pintor", city: "Barcelona", username: "maria-lopez" },
    { id: "3", displayName: "David Martínez", professionId: "electricista", city: "Tarragona", username: "david-martinez" },
    { id: "4", displayName: "Carlos Pérez", professionId: "barbero", city: "Madrid", username: "carlos-perez" },
  ];

  useEffect(() => {
    const fetchPros = async () => {
      try {
        const q = query(
          collection(db, "public_profiles"), 
          where("membershipStatus", "==", "professional"),
          where("isDiscoverable", "==", true),
          limit(4)
        );
        const snap = await getDocs(q);
        if (!snap.empty) {
          setFeaturedPros(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } else {
          setFeaturedPros(fallbackPros);
        }
      } catch (error) {
        console.error("Error fetching featured pros:", error);
        setFeaturedPros(fallbackPros);
      }
    };
    fetchPros();
  }, []);

  // ✅ جلب حالة المستخدم لإخفاء بانر الترقية
  useEffect(() => {
    const checkUserStatus = async () => {
      if (user) {
        const profileSnap = await getDoc(doc(db, "public_profiles", user.uid));
        if (profileSnap.exists()) {
          setMembershipStatus(profileSnap.data().membershipStatus || "free");
        }
      } else {
        setMembershipStatus("free");
      }
    };
    checkUserStatus();
  }, [user]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/profesionales?q=${encodeURIComponent(searchTerm)}`);
    } else {
      router.push(`/profesionales`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="relative bg-brand-900 overflow-hidden">
        <div className="absolute inset-0">
           <Image src={PROFESSIONS_DATA.carpintero.image} alt="Hero" fill className="object-cover opacity-20" priority />
           <div className="absolute inset-0 bg-gradient-to-r from-brand-900 via-brand-900/90 to-transparent"></div>
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32 flex flex-col items-start">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight max-w-2xl leading-tight">
            Encuentra y destaca <br />
            <span className="text-accent-500">tu talento profesional</span>
          </h1>
          <p className="mt-6 text-lg md:text-xl text-gray-200 max-w-xl">
            Descubre profesionales y artesanos en España, conoce sus trabajos y contacta fácilmente.
          </p>
          
          <form onSubmit={handleSearch} className="mt-8 w-full max-w-2xl flex rounded-full bg-white shadow-xl p-2">
            <input 
              type="text" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar por profesión, ciudad o nombre..." 
              className="flex-1 px-6 py-3 rounded-full border-none focus:ring-0 text-gray-900 placeholder-gray-400 outline-none" 
            />
            <button type="submit" className="rounded-full bg-accent-500 px-8 py-3 font-bold text-brand-900 hover:bg-accent-400 transition">Buscar</button>
          </form>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10">
        <div className="bg-white rounded-2xl shadow-lg p-4 flex gap-4 overflow-x-auto hide-scrollbar">
          {Object.entries(PROFESSIONS_DATA).slice(0, 6).map(([key, data]) => (
            <Link key={key} href={`/profesionales?cat=${key}`} className="flex flex-col items-center justify-center min-w-[100px] p-3 rounded-xl hover:bg-gray-50 transition border border-transparent hover:border-gray-200">
              <div className="text-3xl mb-2">{data.icon}</div>
              <span className="text-xs font-semibold text-gray-700">{data.name}</span>
            </Link>
          ))}
          <Link href="/categorias" className="flex flex-col items-center justify-center min-w-[100px] p-3 rounded-xl hover:bg-gray-50 transition text-gray-500">
             <div className="text-3xl mb-2">•••</div>
             <span className="text-xs font-semibold">Más</span>
          </Link>
        </div>
      </section>

      {/* Featured Professionals */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex justify-between items-end mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Profesionales destacados</h2>
          <Link href="/profesionales" className="text-sm font-semibold text-brand-600 hover:text-brand-700">Ver todos →</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredPros.map((pro) => {
            const profData = PROFESSIONS_DATA[pro.professionId] || PROFESSIONS_DATA.otro;
            return (
              <div key={pro.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition-shadow duration-300 group">
                <div className="relative h-48 overflow-hidden bg-gray-100">
                  <Image src={profData.image} alt={pro.displayName} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-bold text-gray-900">{pro.displayName || "Profesional"}</h3>
                  <p className="text-sm text-brand-600 font-medium mt-1">{profData.name}</p>
                  <div className="flex items-center gap-2 mt-3 text-sm text-gray-600">
                    <span>📍 {pro.city || "España"}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-2 text-sm">
                    <span className="text-yellow-400">⭐</span>
                    <span className="font-bold text-gray-900">5.0</span>
                    <span className="text-gray-500">(Nuevo)</span>
                  </div>
                  <Link href={`/p/${pro.username || pro.id}`} className="mt-5 block w-full text-center rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 transition">
                    Ver perfil →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ✅ Promo Banner - يظهر فقط إذا لم يكن المستخدم Pro */}
      {membershipStatus !== "professional" && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
          <div className="bg-brand-900 rounded-3xl p-8 md:p-12 flex flex-col md:flex-row items-center justify-between overflow-hidden relative">
            <div className="relative z-10 md:w-2/3">
              <h2 className="text-2xl md:text-3xl font-bold text-white mb-4 flex items-center gap-3">
                <span className="text-4xl">👑</span> Consigue tu perfil profesional
              </h2>
              <p className="text-gray-300 text-lg mb-6 max-w-lg">
                Obtén un enlace único, un código QR y una tarjeta profesional por solo {PROFESSIONAL_PRICE_EUR}€ al año.
              </p>
              <Link href="/register" className="inline-block bg-accent-500 text-brand-900 font-bold px-8 py-3 rounded-full hover:bg-accent-400 transition">
                Destacar ahora
              </Link>
            </div>
            <div className="relative z-10 mt-8 md:mt-0 flex gap-4 items-center">
               <div className="bg-white p-3 rounded-xl shadow-xl">
                  <div className="w-24 h-24 bg-gray-200 rounded flex items-center justify-center text-4xl">📱</div>
               </div>
               <div className="bg-white p-4 rounded-xl shadow-xl transform rotate-6 hidden sm:block">
                  <div className="w-32 h-20 bg-gray-200 rounded flex items-center justify-center text-2xl">💳</div>
               </div>
            </div>
          </div>
        </section>
      )}
      
      {/* ✅ Footer Trust Badges - تفعيل الروابط */}
      <footer className="bg-white border-t border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-8 text-center text-sm font-medium text-gray-500">
           
           <div className="flex flex-col items-center gap-2 cursor-help" title="Verificamos los perfiles para garantizar la mejor calidad.">
             <span className="text-2xl">🛡️</span>
             <span>Confianza y calidad<br/>en cada trabajo</span>
           </div>

           <Link href="/profesionales" className="flex flex-col items-center gap-2 hover:text-brand-600 transition">
             <span className="text-2xl">👥</span>
             <span>Comunidad profesional<br/>en toda España</span>
           </Link>

           <div className="flex flex-col items-center gap-2 cursor-help" title="Conecta con clientes locales en tu provincia.">
             <span className="text-2xl">⚡</span>
             <span>Conecta con clientes<br/>de tu zona</span>
           </div>

           <a href="mailto:ahmedbachare95@gmail.com" className="flex flex-col items-center gap-2 hover:text-brand-600 transition">
             <span className="text-2xl">🎧</span>
             <span>Soporte siempre<br/>a tu lado</span>
           </a>

        </div>
      </footer>
    </div>
  );
}