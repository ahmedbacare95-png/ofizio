"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState, useRef } from "react";
import { collection, query, where, getDocs, doc, getDoc, setDoc, addDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Image from "next/image";

export default function ProjectsPage() {
  const { user, getIdToken } = useAuth();
  
  const [activeTab, setActiveTab] = useState<'projects' | 'machines'>('projects');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });

  // --- حالات الأعمال (Projects) ---
  const [projects, setProjects] = useState<any[]>([]);
  const [newProject, setNewProject] = useState({ title: "", description: "" });
  const [projectImage, setProjectImage] = useState<File | null>(null);
  const [isAddingProject, setIsAddingProject] = useState(false);
  const projectFileRef = useRef<HTMLInputElement>(null);

  // --- حالات الماكينات (Machines) ---
  const [machines, setMachines] = useState<any[]>([]);
  const [newMachineName, setNewMachineName] = useState("");
  const [machineImage, setMachineImage] = useState<File | null>(null);
  const [isAddingMachine, setIsAddingMachine] = useState(false);
  const [newMachineRating, setNewMachineRating] = useState(1); // ✅ حالة تقييم الماكينة (1-4)
  const machineFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const projQuery = query(collection(db, "projects"), where("ownerId", "==", user!.uid));
      const projSnap = await getDocs(projQuery);
      setProjects(projSnap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => b.createdAt?.toMillis() - a.createdAt?.toMillis()));

      const profileSnap = await getDoc(doc(db, "public_profiles", user!.uid));
      if (profileSnap.exists()) {
        setMachines(profileSnap.data().machines || []);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const uploadImage = async (file: File) => {
    const token = await getIdToken();
    if (!token) throw new Error("No auth");
    const formData = new FormData();
    formData.append("image", file);
    const res = await fetch("/api/upload", {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: formData,
    });
    const data = await res.json();
    if (!data.url) throw new Error(data.error || "Error al subir");
    return data.url;
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectImage) {
      setMessage({ text: "Por favor, selecciona una imagen para el trabajo.", type: "error" });
      return;
    }
    setIsAddingProject(true);
    setMessage({ text: "", type: "" });

    try {
      const imageUrl = await uploadImage(projectImage);
      await addDoc(collection(db, "projects"), {
        ownerId: user!.uid,
        title: newProject.title,
        description: newProject.description,
        imageUrl,
        createdAt: serverTimestamp(),
      });
      setNewProject({ title: "", description: "" });
      setProjectImage(null);
      if (projectFileRef.current) projectFileRef.current.value = "";
      setMessage({ text: "¡Trabajo añadido con éxito!", type: "success" });
      fetchData();
    } catch (error) {
      setMessage({ text: "Error al añadir el trabajo.", type: "error" });
    } finally {
      setIsAddingProject(false);
    }
  };

  const handleDeleteProject = async (id: string) => {
    if (!confirm("¿Seguro que quieres eliminar este trabajo?")) return;
    try {
      await deleteDoc(doc(db, "projects", id));
      setProjects(projects.filter(p => p.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleAddMachine = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!machineImage) {
      setMessage({ text: "Por favor, selecciona una imagen para la máquina.", type: "error" });
      return;
    }
    setIsAddingMachine(true);
    setMessage({ text: "", type: "" });

    try {
      const imageUrl = await uploadImage(machineImage);
      // ✅ حفظ التقييم مع الماكينة
      const updatedMachines = [...machines, { name: newMachineName, imageUrl, rating: newMachineRating }];
      
      await setDoc(doc(db, "public_profiles", user!.uid), { machines: updatedMachines }, { merge: true });
      
      setMachines(updatedMachines);
      setNewMachineName("");
      setMachineImage(null);
      setNewMachineRating(1); // إعادة التقييم للافتراضي
      if (machineFileRef.current) machineFileRef.current.value = "";
      setMessage({ text: "¡Máquina añadida con éxito!", type: "success" });
    } catch (error) {
      setMessage({ text: "Error al añadir la máquina.", type: "error" });
    } finally {
      setIsAddingMachine(false);
    }
  };

  const handleDeleteMachine = async (index: number) => {
    if (!confirm("¿Seguro que quieres eliminar esta máquina?")) return;
    try {
      const updatedMachines = machines.filter((_, i) => i !== index);
      await setDoc(doc(db, "public_profiles", user!.uid), { machines: updatedMachines }, { merge: true });
      setMachines(updatedMachines);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) return <div className="text-center py-20">Cargando...</div>;

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-brand-900">Mi Portafolio</h1>
          <p className="text-gray-500">Gestiona tus trabajos y el equipo que utilizas.</p>
        </div>
      </div>

      {message.text && (
        <div className={`p-4 rounded-xl text-sm font-medium border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
          {message.text}
        </div>
      )}

      {/* التبويبات */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('projects')}
          className={`px-6 py-3 font-bold text-lg transition-colors ${activeTab === 'projects' ? 'border-b-4 border-brand-600 text-brand-700' : 'text-gray-500 hover:text-gray-800'}`}
        >
          💼 Mis Trabajos ({projects.length})
        </button>
        <button
          onClick={() => setActiveTab('machines')}
          className={`px-6 py-3 font-bold text-lg transition-colors ${activeTab === 'machines' ? 'border-b-4 border-brand-600 text-brand-700' : 'text-gray-500 hover:text-gray-800'}`}
        >
          ⚙️ Mi Maquinaria ({machines.length})
        </button>
      </div>

      {/* ================= محتوى تبويب الأعمال ================= */}
      {activeTab === 'projects' && (
        <div className="space-y-8 animate-fade-in">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Añadir nuevo trabajo</h2>
            <form onSubmit={handleAddProject} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Título del trabajo</label>
                  <input type="text" required value={newProject.title} onChange={e => setNewProject({...newProject, title: e.target.value})} className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:ring-2 focus:ring-brand-500" placeholder="Ej. Restauración de mesa de roble" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Descripción (opcional)</label>
                  <textarea rows={3} value={newProject.description} onChange={e => setNewProject({...newProject, description: e.target.value})} className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:ring-2 focus:ring-brand-500 resize-none" placeholder="Detalles del trabajo..." />
                </div>
              </div>
              <div className="flex flex-col">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Imagen del trabajo</label>
                <div className="flex-1 border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center p-4 bg-gray-50 hover:bg-gray-100 transition cursor-pointer" onClick={() => projectFileRef.current?.click()}>
                  {projectImage ? (
                    <span className="text-green-600 font-semibold">{projectImage.name}</span>
                  ) : (
                    <>
                      <span className="text-3xl mb-2">📸</span>
                      <span className="text-sm text-gray-500">Haz clic para subir foto</span>
                    </>
                  )}
                </div>
                <input type="file" accept="image/*" className="hidden" ref={projectFileRef} onChange={e => setProjectImage(e.target.files?.[0] || null)} />
                <button type="submit" disabled={isAddingProject} className="mt-4 bg-brand-600 text-white font-bold py-2.5 rounded-lg hover:bg-brand-700 transition disabled:opacity-50">
                  {isAddingProject ? "Subiendo..." : "Publicar Trabajo"}
                </button>
              </div>
            </form>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {projects.map(p => (
              <div key={p.id} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 group">
                <div className="relative h-40">
                  <Image src={p.imageUrl} alt={p.title} fill className="object-cover" />
                  <button onClick={() => handleDeleteProject(p.id)} className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition shadow-md">🗑️</button>
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-gray-800 line-clamp-1">{p.title}</h3>
                  <p className="text-sm text-gray-500 line-clamp-2 mt-1">{p.description}</p>
                </div>
              </div>
            ))}
            {projects.length === 0 && <div className="col-span-3 text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed">Aún no tienes trabajos publicados.</div>}
          </div>
        </div>
      )}

      {/* ================= محتوى تبويب الماكينات ================= */}
      {activeTab === 'machines' && (
        <div className="space-y-8 animate-fade-in">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-bold text-gray-800 mb-4">Añadir nueva máquina</h2>
            <form onSubmit={handleAddMachine} className="flex flex-col md:flex-row gap-4 items-start md:items-end flex-wrap">
              <div className="flex-1 w-full min-w-[200px]">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nombre de la máquina</label>
                <input type="text" required value={newMachineName} onChange={e => setNewMachineName(e.target.value)} className="w-full rounded-lg border border-gray-300 px-4 py-2 outline-none focus:ring-2 focus:ring-brand-500" placeholder="Ej. Fresadora CNC" />
              </div>
              
              {/* ✅ نظام تقييم النجوم */}
              <div className="w-full md:w-auto">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Nivel de experiencia</label>
                <div className="flex items-center gap-1 bg-gray-50 border border-gray-300 rounded-lg px-4 py-2 h-[42px]">
                  {[1, 2, 3, 4].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setNewMachineRating(star)}
                      className={`text-2xl transition hover:scale-110 ${newMachineRating >= star ? 'text-yellow-400' : 'text-gray-300'}`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="ml-2 text-xs text-gray-500 font-medium">
                    {newMachineRating === 1 && "(Usada 1 vez)"}
                    {newMachineRating === 2 && "(Varias veces)"}
                    {newMachineRating === 3 && "(Buen nivel)"}
                    {newMachineRating === 4 && "(Experto)"}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full min-w-[200px]">
                <label className="block text-sm font-semibold text-gray-700 mb-1">Imagen</label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center p-2 bg-gray-50 hover:bg-gray-100 transition cursor-pointer h-[42px]" onClick={() => machineFileRef.current?.click()}>
                   <span className="text-sm text-gray-500 truncate">{machineImage ? machineImage.name : "📸 Subir foto"}</span>
                </div>
                <input type="file" accept="image/*" className="hidden" ref={machineFileRef} onChange={e => setMachineImage(e.target.files?.[0] || null)} />
              </div>
              
              <button type="submit" disabled={isAddingMachine} className="w-full md:w-auto bg-brand-900 text-white font-bold px-8 py-2.5 rounded-lg hover:bg-brand-800 transition disabled:opacity-50 h-[42px]">
                {isAddingMachine ? "Subiendo..." : "Añadir"}
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {machines.map((m, idx) => (
              <div key={idx} className="bg-white rounded-xl overflow-hidden shadow-sm border border-gray-100 group">
                <div className="relative h-32">
                  <Image src={m.imageUrl} alt={m.name} fill className="object-cover" />
                  <button onClick={() => handleDeleteMachine(idx)} className="absolute top-2 right-2 bg-red-500 text-white p-1 rounded-md opacity-0 group-hover:opacity-100 transition text-xs shadow-md">🗑️</button>
                </div>
                <div className="p-3 text-center border-t border-gray-100 flex flex-col items-center">
                  <h3 className="font-bold text-sm text-gray-800 truncate w-full">{m.name}</h3>
                  {/* ✅ عرض النجوم التي تم حفظها */}
                  <div className="flex text-yellow-400 text-sm mt-1">
                    {[1, 2, 3, 4].map((star) => (
                      <span key={star} className={m.rating >= star ? 'opacity-100' : 'opacity-20'}>
                        ★
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
            {machines.length === 0 && <div className="col-span-4 text-center py-10 text-gray-500 bg-gray-50 rounded-xl border border-dashed">Aún no has registrado ninguna máquina.</div>}
          </div>
        </div>
      )}
    </div>
  );
}