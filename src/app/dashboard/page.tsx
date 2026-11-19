"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc, collection, addDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";

const PROFESSIONS = [
  { id: "albanil", name: "Albañil" },
  { id: "electricista", name: "Electricista" },
  { id: "fontanero", name: "Fontanero" },
  { id: "carpintero", name: "Carpintero" },
  { id: "pintor", name: "Pintor" },
  { id: "artesano", name: "Artesano" },
  { id: "fotografo", name: "Fotógrafo" },
  { id: "disenador", name: "Diseñador" },
  { id: "otro", name: "Otro" },
];

export default function DashboardPage() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  
  const [profile, setProfile] = useState({ username: "", city: "", professionId: "", bio: "" });
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");

  const [newProject, setNewProject] = useState({ title: "", description: "" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [projectMessage, setProjectMessage] = useState("");

  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        try {
          const docRef = doc(db, "users", user.uid);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfile({
              username: data.username || "",
              city: data.city || "",
              professionId: data.professionId || "",
              bio: data.bio || "",
            });
          }
        } catch (error) { console.error(error); } finally { setIsLoadingData(false); }
      };
      fetchProfile();
    }
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setMessage("");
    try {
      await setDoc(doc(db, "users", user.uid), { ...profile }, { merge: true });
      await setDoc(doc(db, "public_profiles", user.uid), {
        uid: user.uid,
        username: profile.username,
        displayName: user.email?.split('@')[0] || "Usuario", 
        bio: profile.bio,
        professionId: profile.professionId,
        city: profile.city,
        isDiscoverable: true,
        membershipStatus: "free",
      }, { merge: true });
      setMessage("¡Perfil guardado con éxito! ✅");
    } catch (error: any) { setMessage("Error: " + error.message); } finally { setIsSaving(false); }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !imageFile) return;
    setIsUploading(true);
    setProjectMessage("");

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      
      const imgbbApiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
      if (!imgbbApiKey) throw new Error("Falta la clave API de ImgBB en .env.local");

      const response = await fetch(`https://api.imgbb.com/1/upload?key=${imgbbApiKey}`, {
        method: "POST",
        body: formData,
      });

      const result = await response.json();
      if (!result.success) throw new Error("Error al subir la imagen a ImgBB");

      const imageUrl = result.data.url;

      await addDoc(collection(db, "projects"), {
        ownerId: user.uid,
        title: newProject.title,
        description: newProject.description,
        imageUrl: imageUrl,
        professionId: profile.professionId,
        status: "published",
        createdAt: new Date(),
      });

      setProjectMessage("¡Proyecto añadido con éxito! 🎉");
      setNewProject({ title: "", description: "" });
      setImageFile(null);
      const fileInput = document.getElementById('projectImage') as HTMLInputElement;
      if (fileInput) fileInput.value = '';
      
    } catch (error: any) {
      console.error(error);
      setProjectMessage("Error al subir el proyecto: " + error.message);
    } finally {
      setIsUploading(false);
    }
  };

  if (loading || isLoadingData) return <div className="p-8 text-center">Cargando...</div>;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-4xl space-y-8">
        
        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <div className="flex items-center justify-between border-b pb-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-ink-900">Mi Perfil</h1>
              <p className="text-sm text-ink-500">Gestiona tu información pública</p>
            </div>
            <div className="flex gap-2">
              {profile.username && (
                <a href={`/p/${profile.username}`} target="_blank" className="rounded-md bg-green-50 px-4 py-2 text-sm font-medium text-green-700 hover:bg-green-100">
                  Ver mi perfil
                </a>
              )}
              <button onClick={async () => { await logout(); router.push("/"); }} className="rounded-md bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100">Salir</button>
            </div>
          </div>

          {message && <div className={`mb-4 rounded-md p-3 text-sm ${message.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>{message}</div>}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink-700">Nombre de usuario</label>
                <input type="text" required value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value.toLowerCase().replace(/\s+/g, '') })} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" placeholder="ej. juanperez" />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-700">Ciudad</label>
                <input type="text" required value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" placeholder="Ej. Madrid" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700">Profesión</label>
              <select required value={profile.professionId} onChange={(e) => setProfile({ ...profile, professionId: e.target.value })} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2">
                <option value="">Selecciona tu oficio...</option>
                {PROFESSIONS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700">Sobre ti (Bio)</label>
              <textarea rows={3} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" placeholder="Describe tu experiencia..." />
            </div>
            <button type="submit" disabled={isSaving} className="btn-primary w-full md:w-auto">{isSaving ? "Guardando..." : "Guardar Perfil"}</button>
          </form>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-sm">
          <h2 className="text-xl font-bold text-ink-900 mb-4">Añadir un nuevo trabajo</h2>
          
          {projectMessage && <div className={`mb-4 rounded-md p-3 text-sm ${projectMessage.includes('Error') ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>{projectMessage}</div>}

          <form onSubmit={handleAddProject} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-ink-700">Título del trabajo</label>
              <input type="text" required value={newProject.title} onChange={(e) => setNewProject({ ...newProject, title: e.target.value })} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" placeholder="Ej. Armario de madera a medida" />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700">Descripción</label>
              <textarea required rows={2} value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2" placeholder="Detalles del trabajo..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-700">Foto del trabajo</label>
              <input id="projectImage" type="file" accept="image/*" required onChange={(e) => setImageFile(e.target.files ? e.target.files[0] : null)} className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100" />
            </div>
            <button type="submit" disabled={isUploading} className="btn-primary w-full md:w-auto bg-brand-700 hover:bg-brand-900">
              {isUploading ? "Subiendo imagen..." : "Publicar Trabajo"}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}