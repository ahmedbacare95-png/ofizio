"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { APP_NAME, APP_TAGLINE, PROFESSIONAL_PRICE_EUR } from "@/lib/constants";

const PROFESSIONS: Record<string, string> = {
  albanil: "Albañil",
  electricista: "Electricista",
  fontanero: "Fontanero",
  carpintero: "Carpintero",
  pintor: "Pintor",
  artesano: "Artesano",
  fotografo: "Fotógrafo",
  disenador: "Diseñador",
  otro: "Otro",
};

export default function HomePage() {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // حالات البحث والتصفية
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProfession, setSelectedProfession] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [availableCities, setAvailableCities] = useState<string[]>([]);

  useEffect(() => {
    const fetchProfiles = async () => {
      try {
        const q = query(collection(db, "public_profiles"), where("isDiscoverable", "==", true));
        const querySnapshot = await getDocs(q);
        
        const profilesData = querySnapshot.docs.map(doc => doc.data());
        setProfiles(profilesData);

        // استخراج المدن الفريدة لاستخدامها في القائمة المنسدلة
        const cities = Array.from(new Set(profilesData.map((p: any) => p.city).filter(Boolean)));
        setAvailableCities(cities.sort());
        
      } catch (error) {
        console.error("Error fetching profiles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfiles();
  }, []);

  // منطق التصفية
  const filteredProfiles = profiles.filter((profile) => {
    const matchesSearch = 
      profile.displayName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.city?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      profile.bio?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesProfession = selectedProfession ? profile.professionId === selectedProfession : true;
    const matchesCity = selectedCity ? profile.city === selectedCity : true;

    return matchesSearch && matchesProfession && matchesCity;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <Link href="/" className="text-2xl font-bold text-brand-700">{APP_NAME}</Link>
            <span className="hidden text-xs text-ink-500 sm:inline">{APP_TAGLINE}</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-ink-700 hover:text-brand-600">Iniciar sesión</Link>
            <Link href="/register" className="btn-primary">Crear cuenta</Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-brand-900 text-white py-16">
        <div className="mx-auto max-w-4xl px-4 text-center">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl mb-4">
            Encuentra al profesional perfecto
          </h1>
          <p className="text-lg text-brand-100 mb-8">
            Explora los mejores artesanos, constructores y profesionales de España.
          </p>
          
          {/* شريط البحث */}
          <div className="mx-auto max-w-2xl flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-xl shadow-lg">
            <input
              type="text"
              placeholder="Buscar por nombre, ciudad o palabra clave..."
              className="flex-1 px-4 py-3 text-ink-900 rounded-lg focus:outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button className="bg-brand-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-brand-700 transition">
              Buscar
            </button>
          </div>
        </div>
      </section>

      {/* Filters and Results */}
      <main className="mx-auto max-w-6xl px-4 py-12">
        
        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <select 
            className="border border-gray-300 rounded-lg px-4 py-2 text-ink-700 focus:outline-none focus:border-brand-500 bg-white"
            value={selectedProfession}
            onChange={(e) => setSelectedProfession(e.target.value)}
          >
            <option value="">Todas las profesiones</option>
            {Object.entries(PROFESSIONS).map(([id, name]) => (
              <option key={id} value={id}>{name}</option>
            ))}
          </select>

          <select 
            className="border border-gray-300 rounded-lg px-4 py-2 text-ink-700 focus:outline-none focus:border-brand-500 bg-white"
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
          >
            <option value="">Todas las ciudades</option>
            {availableCities.map(city => (
              <option key={city} value={city}>{city}</option>
            ))}
          </select>

          <div className="flex items-center text-sm text-ink-500 ml-auto">
            {filteredProfiles.length} profesionales encontrados
          </div>
        </div>

        {/* Results Grid */}
        {loading ? (
          <div className="text-center py-20 text-ink-500">Cargando profesionales...</div>
        ) : filteredProfiles.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-dashed border-gray-300">
            <h3 className="text-lg font-medium text-ink-900 mb-2">No se encontraron resultados</h3>
            <p className="text-ink-500">Intenta ajustar tu búsqueda o filtros.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((profile) => (
              <Link 
                href={`/p/${profile.username}`} 
                key={profile.uid}
                className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition group"
              >
                <div className="h-24 bg-gradient-to-r from-brand-500 to-brand-700"></div>
                <div className="px-6 pb-6 relative">
                  <div className="-mt-10 mb-4">
                    <div className="h-20 w-20 rounded-full bg-white p-1 shadow-sm">
                      <div className="h-full w-full rounded-full bg-gray-200 flex items-center justify-center text-2xl font-bold text-gray-400 group-hover:bg-brand-50 group-hover:text-brand-600 transition">
                        {profile.displayName?.charAt(0).toUpperCase()}
                      </div>
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-ink-900">{profile.displayName}</h3>
                  <p className="text-sm font-medium text-brand-600 mt-1">
                    {PROFESSIONS[profile.professionId] || "Profesional"}
                  </p>
                  <p className="text-sm text-ink-500 mt-2 flex items-center gap-1">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                    {profile.city || "Ubicación no especificada"}
                  </p>
                  <p className="text-sm text-ink-500 mt-3 line-clamp-2">
                    {profile.bio || "Sin descripción."}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}