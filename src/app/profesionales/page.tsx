"use client";
import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { PROFESSIONS_DATA } from "@/lib/professions";
import PublicNavbar from "@/components/PublicNavbar";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

function ProfessionalsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  const initialCat = searchParams.get("cat") || "";

  const [searchTerm, setSearchTerm] = useState(initialQuery);
  const [category, setCategory] = useState(initialCat);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfessionals = async () => {
    setLoading(true);
    try {
      let q = query(collection(db, "public_profiles"), where("isDiscoverable", "==", true));
      
      if (category) {
        q = query(q, where("professionId", "==", category));
      }

      const snap = await getDocs(q);
      let results = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      // فلترة نصية بسيطة للبحث (لأن Firestore لا يدعم بحث نصي كامل بدون Algolia)
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        results = results.filter((p: any) => 
          p.displayName?.toLowerCase().includes(term) || 
          p.city?.toLowerCase().includes(term) ||
          p.bio?.toLowerCase().includes(term)
        );
      }

      setProfessionals(results);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfessionals();
  }, [category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchProfessionals();
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <PublicNavbar />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Directorio de Profesionales</h1>
        
        {/* شريط الفلترة */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4">
          <form onSubmit={handleSearch} className="flex-1 flex gap-2">
             <input 
               type="text" 
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               placeholder="Buscar por nombre o ciudad..." 
               className="flex-1 border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500"
             />
             <button type="submit" className="bg-brand-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-brand-700">Buscar</button>
          </form>
          <select 
            value={category} 
            onChange={(e) => setCategory(e.target.value)}
            className="border border-gray-300 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-brand-500 bg-white min-w-[200px]"
          >
            <option value="">Todas las categorías</option>
            {Object.entries(PROFESSIONS_DATA).map(([key, data]) => (
               <option key={key} value={key}>{data.name}</option>
            ))}
          </select>
        </div>

        {/* النتائج */}
        {loading ? (
          <div className="text-center py-20 text-gray-500">Buscando profesionales...</div>
        ) : professionals.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
            <p className="text-gray-500 text-lg">No se encontraron profesionales con esos filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
             {professionals.map((pro) => {
               const profData = PROFESSIONS_DATA[pro.professionId] || PROFESSIONS_DATA.otro;
               return (
                 <div key={pro.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl transition group">
                   <div className="relative h-48 bg-gray-100">
                     <Image src={profData.image} alt={pro.displayName} fill className="object-cover" />
                   </div>
                   <div className="p-5">
                     <h3 className="text-lg font-bold text-gray-900">{pro.displayName}</h3>
                     <p className="text-sm text-brand-600 font-medium">{profData.name}</p>
                     <p className="text-sm text-gray-500 mt-2">📍 {pro.city || "España"}</p>
                     <Link href={`/p/${pro.username || pro.id}`} className="mt-4 block w-full text-center rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 transition">
                       Ver perfil
                     </Link>
                   </div>
                 </div>
               );
             })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfessionalsPage() {
  return (
    <Suspense fallback={<div>Cargando...</div>}>
      <ProfessionalsContent />
    </Suspense>
  );
}