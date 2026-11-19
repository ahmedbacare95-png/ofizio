"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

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

export default function PublicProfilePage() {
  const params = useParams();
  const username = params.username as string;

  const [profile, setProfile] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    const fetchProfileAndProjects = async () => {
      try {
        // 1. جلب بيانات الملف الشخصي
        const profileQuery = query(collection(db, "public_profiles"), where("username", "==", username));
        const profileSnapshot = await getDocs(profileQuery);

        if (!profileSnapshot.empty) {
          const profileData = profileSnapshot.docs[0].data();
          setProfile(profileData);

          // 2. جلب المشاريع التي تخص هذا المستخدم
          const projectsQuery = query(
            collection(db, "projects"), 
            where("ownerId", "==", profileData.uid),
            where("status", "==", "published")
          );
          const projectsSnapshot = await getDocs(projectsQuery);
          
          const projectsList = projectsSnapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          }));
          
          setProjects(projectsList);
        } else {
          setNotFound(true);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    if (username) fetchProfileAndProjects();
  }, [username]);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-ink-500">Cargando perfil...</div>;
  }

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl font-bold text-ink-900 mb-4">404</h1>
        <p className="text-ink-500 mb-8">El perfil profesional que buscas no existe o fue eliminado.</p>
        <Link href="/" className="btn-primary">Volver al inicio</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="mx-auto max-w-4xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-brand-700">{APP_NAME}</Link>
          <Link href="/" className="text-sm font-medium text-ink-500 hover:text-brand-600">Crear mi perfil</Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-12">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-brand-600 to-brand-900"></div>
          <div className="px-8 pb-8">
            <div className="relative flex justify-between items-end -mt-12 mb-6">
              <div className="h-24 w-24 rounded-full bg-white p-1 shadow-md">
                <div className="h-full w-full rounded-full bg-gray-200 flex items-center justify-center text-3xl font-bold text-gray-400">
                  {profile.displayName?.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>

            <div>
              <h1 className="text-3xl font-bold text-ink-900">{profile.displayName}</h1>
              <p className="text-lg text-brand-600 font-medium mt-1">
                {PROFESSIONS[profile.professionId] || "Profesional"}
              </p>
              <p className="text-ink-500 mt-2 flex items-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                {profile.city}
              </p>
            </div>

            <div className="mt-8">
              <h2 className="text-lg font-semibold text-ink-900 border-b pb-2 mb-4">Sobre mí</h2>
              <p className="text-ink-700 leading-relaxed whitespace-pre-wrap">
                {profile.bio || "Este profesional aún no ha añadido una descripción."}
              </p>
            </div>
          </div>
        </div>

        {/* قسم عرض الأعمال */}
        <div>
          <h2 className="text-2xl font-bold text-ink-900 mb-6">Trabajos recientes</h2>
          
          {projects.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
              <p className="text-ink-500">Este profesional aún no ha publicado trabajos.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project) => (
                <div key={project.id} className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden group">
                  {/* نستخدم وسم img العادي لأن الصور مستضافة خارجياً في ImgBB */}
                  <div className="h-48 overflow-hidden bg-gray-100">
                    <img 
                      src={project.imageUrl} 
                      alt={project.title} 
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-semibold text-ink-900">{project.title}</h3>
                    <p className="text-sm text-ink-500 mt-2 line-clamp-2">{project.description}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}