"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { collection, query, where, getDocs, doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { PROFESSIONS_DATA } from "@/lib/professions";
import Image from "next/image";
import Link from "next/link";
import PublicNavbar from "@/components/PublicNavbar";

export default function PublicProfilePage() {
  const params = useParams();
  const identifier = params.username as string;
  
  const [profile, setProfile] = useState<any>(null);
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'projects' | 'machines'>('projects');

  useEffect(() => {
    const fetchProfileAndProjects = async () => {
      if (!identifier) return;
      try {
        // البحث المباشر والسريع بالـ UID (Document ID)
        let profileDoc = await getDoc(doc(db, "public_profiles", identifier));
        let profileData = null;

        if (profileDoc.exists()) {
          profileData = { id: profileDoc.id, ...profileDoc.data() };
        } else {
          // إذا لم يجده بالـ UID، يبحث بالـ Username
          const q = query(collection(db, "public_profiles"), where("username", "==", identifier));
          const snap = await getDocs(q);
          if (!snap.empty) {
            profileData = { id: snap.docs[0].id, ...snap.docs[0].data() };
          }
        }

        if (profileData) {
          setProfile(profileData);

          // ✅ تم إصلاح الخطأ هنا: استخدام profileData.id فقط
          const projQuery = query(collection(db, "projects"), where("ownerId", "==", profileData.id));
          const projSnap = await getDocs(projQuery);
          const sortedProjects = projSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            .sort((a: any, b: any) => b.createdAt?.toMillis() - a.createdAt?.toMillis());
          setProjects(sortedProjects);
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProfileAndProjects();
  }, [identifier]);

  if (loading) return <div className="min-h-screen flex items-center justify-center font-bold text-gray-500">Cargando perfil...</div>;
  if (!profile) return (
    <div className="min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">Perfil no encontrado</h1>
      <Link href="/" className="text-brand-600 hover:underline">Volver al inicio</Link>
    </div>
  );

  const profData = PROFESSIONS_DATA[profile.professionId] || PROFESSIONS_DATA.otro;
  const cleanPhone = profile.whatsapp ? profile.whatsapp.replace(/\D/g, '') : '';
  const waNumber = cleanPhone ? (cleanPhone.startsWith('34') ? cleanPhone : `34${cleanPhone}`) : '';
  const whatsappUrl = waNumber 
    ? `https://wa.me/${waNumber}?text=Hola ${profile.displayName}, vi tu perfil en OFIZIO y me gustaría contactarte.` 
    : "#";

  const machines = profile.machines || [];

  return (
    <div className="min-h-screen bg-gray-50 font-sans pb-12">
      <PublicNavbar />
      
      <div className="max-w-5xl mx-auto px-4 py-8 md:py-12">
        <div className="bg-white rounded-3xl overflow-hidden shadow-xl border border-gray-100">
          <div className="h-48 md:h-64 bg-brand-900 relative">
             <Image src={profData.image} alt="Cover" fill className="object-cover opacity-40" />
          </div>
          
          <div className="px-6 md:px-10 pb-10">
            <div className="relative -mt-16 md:-mt-20 mb-6 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white bg-gray-100 overflow-hidden shadow-lg relative shrink-0">
                {profile.avatarUrl ? (
                  <Image src={profile.avatarUrl} alt={profile.displayName} fill className="object-cover" />
                ) : (
                  <div className="flex items-center justify-center h-full text-6xl text-gray-300">👤</div>
                )}
              </div>
              
              {waNumber ? (
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="bg-green-500 hover:bg-green-600 text-white font-bold px-8 py-3.5 rounded-full shadow-lg flex items-center gap-2 transition transform hover:-translate-y-1">
                  <span className="text-xl">💬</span> Contactar por WhatsApp
                </a>
              ) : (
                <div className="bg-gray-100 text-gray-500 font-medium px-6 py-3 rounded-full text-sm">Sin número de contacto</div>
              )}
            </div>

            <div>
              <h1 className="text-3xl md:text-4xl font-black text-gray-900">{profile.displayName}</h1>
              <p className="text-lg text-brand-600 font-bold flex items-center gap-2 mt-2">{profData.icon} {profData.name}</p>
              <p className="text-gray-500 mt-1 flex items-center gap-2 font-medium">📍 {profile.city || "España"}</p>
              
              <div className="mt-8 pt-8 border-t border-gray-100">
                <h2 className="text-xl font-bold text-gray-800 mb-3">Sobre mí</h2>
                <p className="text-gray-600 leading-relaxed text-lg">{profile.bio || "Este profesional aún no ha añadido una descripción."}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12">
          <div className="flex border-b border-gray-200 mb-6 space-x-8">
            <button 
              onClick={() => setActiveTab('projects')} 
              className={`pb-4 text-lg font-bold transition-colors ${activeTab === 'projects' ? 'border-b-4 border-brand-600 text-brand-700' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Trabajos Realizados ({projects.length})
            </button>
            <button 
              onClick={() => setActiveTab('machines')} 
              className={`pb-4 text-lg font-bold transition-colors ${activeTab === 'machines' ? 'border-b-4 border-brand-600 text-brand-700' : 'text-gray-500 hover:text-gray-800'}`}
            >
              Maquinaria ({machines.length})
            </button>
          </div>

          {activeTab === 'projects' && (
            <div>
              {projects.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {projects.map((project) => (
                    <div key={project.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-xl transition group">
                      <div className="relative h-56 bg-gray-100">
                        {project.imageUrl ? (
                          <Image src={project.imageUrl} alt={project.title} fill className="object-cover group-hover:scale-105 transition duration-500" />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-400">Sin imagen</div>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="font-bold text-gray-800 text-lg line-clamp-1">{project.title}</h3>
                        <p className="text-sm text-gray-500 mt-2 line-clamp-2">{project.description || "Sin descripción"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
                  <div className="text-5xl mb-3">📂</div>
                  <h3 className="text-lg font-bold text-gray-800">Aún no hay trabajos publicados</h3>
                </div>
              )}
            </div>
          )}

          {activeTab === 'machines' && (
            <div>
              {machines.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
                  {machines.map((machine: any, idx: number) => (
                    <div key={idx} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-lg transition group">
                      <div className="relative h-40 bg-gray-100">
                        <Image src={machine.imageUrl} alt={machine.name} fill className="object-cover group-hover:scale-110 transition duration-500" />
                      </div>
                      <div className="p-4 text-center">
                        <h3 className="font-bold text-gray-800 truncate">{machine.name}</h3>
                        <div className="flex justify-center text-yellow-400 text-lg mt-1 tracking-widest">
                          {[1, 2, 3, 4].map((star) => (
                            <span key={star} className={(machine.rating || 1) >= star ? 'opacity-100' : 'opacity-20'}>
                              ★
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-white rounded-2xl border-2 border-dashed border-gray-200 p-12 text-center">
                  <div className="text-5xl mb-3">⚙️</div>
                  <h3 className="text-lg font-bold text-gray-800">No hay maquinaria registrada</h3>
                  <p className="text-gray-500 mt-1">Este profesional aún no ha añadido las máquinas que sabe usar.</p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}