"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect, useState, useRef } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import { PROFESSIONS_DATA } from "@/lib/professions";
import Image from "next/image";
import QRCode from "qrcode";

export default function ProfilePage() {
  const { user, getIdToken } = useAuth();
  
  const [profile, setProfile] = useState({
    username: "",
    displayName: "",
    city: "",
    professionId: "",
    bio: "",
    avatarUrl: "",
    whatsapp: "",
  });
  
  const [isProfessional, setIsProfessional] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [profileUrl, setProfileUrl] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      const fetchProfile = async () => {
        try {
          const docSnap = await getDoc(doc(db, "public_profiles", user.uid));
          if (docSnap.exists()) {
            const data = docSnap.data();
            setProfile({
              username: data.username || "",
              displayName: data.displayName || user.email?.split('@')[0] || "",
              city: data.city || "",
              professionId: data.professionId || "",
              bio: data.bio || "",
              avatarUrl: data.avatarUrl || "",
              whatsapp: data.whatsapp || "",
            });
            setIsProfessional(data.membershipStatus === "professional");
            
            if (data.username) {
              const url = `${window.location.origin}/p/${data.username}`;
              setProfileUrl(url);
              if (data.membershipStatus === "professional") {
                QRCode.toDataURL(url, { width: 400, margin: 2, color: { dark: "#0f172a", light: "#ffffff" } }).then(setQrCodeUrl);
              }
            }
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
        }
      };
      fetchProfile();
    }
  }, [user]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setMessage({ text: "", type: "" });
    try {
      const token = await getIdToken();
      if (!token) throw new Error("No autenticado");
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/upload", { method: "POST", headers: { Authorization: `Bearer ${token}` }, body: formData });
      const data = await res.json();
      if (data.url) {
        setProfile((prev) => ({ ...prev, avatarUrl: data.url }));
        await setDoc(doc(db, "public_profiles", user!.uid), { avatarUrl: data.url }, { merge: true });
        await setDoc(doc(db, "users", user!.uid), { avatarUrl: data.url }, { merge: true });
        setMessage({ text: "Foto actualizada correctamente.", type: "success" });
      } else throw new Error(data.error || "Error al subir");
    } catch (err) {
      setMessage({ text: "Error al subir la imagen.", type: "error" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setMessage({ text: "", type: "" });
    try {
      await setDoc(doc(db, "users", user.uid), {
        fullName: profile.displayName,
        city: profile.city,
        professionId: profile.professionId,
        whatsapp: profile.whatsapp,
      }, { merge: true });

      await setDoc(doc(db, "public_profiles", user.uid), {
        username: profile.username,
        displayName: profile.displayName,
        bio: profile.bio,
        professionId: profile.professionId,
        city: profile.city,
        whatsapp: profile.whatsapp,
        isDiscoverable: true,
      }, { merge: true });

      setMessage({ text: "¡Perfil guardado con éxito! ✅", type: "success" });
      
      if (profile.username) {
        const url = `${window.location.origin}/p/${profile.username}`;
        setProfileUrl(url);
        if (isProfessional) {
          QRCode.toDataURL(url, { width: 400, margin: 2, color: { dark: "#0f172a", light: "#ffffff" } }).then(setQrCodeUrl);
        }
      }
    } catch (error) {
      setMessage({ text: "Error al guardar los datos.", type: "error" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div className="bg-brand-900 rounded-3xl p-8 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex-1">
          <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
            Tu Identidad Profesional {isProfessional && <span className="text-accent-500 text-lg">PRO 👑</span>}
          </h2>
          {isProfessional ? (
            <div className="mt-4">
              <p className="text-sm text-gray-300 mb-2">Tu enlace público único:</p>
              <div className="flex flex-col sm:flex-row gap-2 max-w-lg">
                <input type="text" readOnly value={profileUrl || "Configura tu nombre de usuario abajo"} className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-sm text-white outline-none" />
                <button onClick={() => { if(profileUrl) { navigator.clipboard.writeText(profileUrl); setMessage({ text: "¡Enlace copiado!", type: "success" }); } }} className="bg-white text-brand-900 px-6 py-3 rounded-xl font-bold text-sm hover:bg-gray-100 transition whitespace-nowrap">Copiar Enlace</button>
              </div>
            </div>
          ) : (
            <div className="mt-4 bg-white/10 border border-white/20 p-4 rounded-xl max-w-lg">
              <p className="text-sm text-gray-200">Necesitas ser Profesional para obtener tu enlace personalizado y código QR.</p>
              <button onClick={() => window.location.href = "/dashboard"} className="mt-3 text-accent-500 font-bold text-sm hover:underline">Hacerme Pro ahora &rarr;</button>
            </div>
          )}
        </div>
        {isProfessional && qrCodeUrl && (
          <div className="relative z-10 text-center bg-white p-3 rounded-2xl shadow-lg">
             <Image src={qrCodeUrl} alt="Código QR" width={120} height={120} className="rounded-lg" />
             <a href={qrCodeUrl} download={`QR-${profile.username}.png`} className="text-xs text-brand-600 font-bold mt-2 block hover:text-brand-800">Descargar QR</a>
          </div>
        )}
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <h2 className="text-xl font-bold text-brand-900 mb-6">Editar Datos Personales</h2>
        
        {message.text && (
          <div className={`mb-6 p-4 rounded-xl text-sm font-medium border ${message.type === 'success' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}`}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-6 pb-6 border-b border-gray-100">
            <div className="relative w-28 h-28 rounded-full overflow-hidden border-4 border-gray-100 bg-gray-50 flex items-center justify-center group shadow-inner">
              {profile.avatarUrl ? <Image src={profile.avatarUrl} alt="Avatar" fill className="object-cover" /> : <span className="text-4xl text-gray-300">👤</span>}
              {isUploading && <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white text-xs font-bold">Subiendo...</div>}
              {!isUploading && (
                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>
                </button>
              )}
            </div>
            <div>
              <h3 className="font-bold text-gray-800">Foto de Perfil</h3>
              <p className="text-sm text-gray-500 mb-3">Una foto profesional genera más confianza.</p>
              <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleAvatarUpload} />
              <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploading} className="text-sm font-semibold text-brand-600 bg-brand-50 px-4 py-2 rounded-lg hover:bg-brand-100 transition">{isUploading ? "Subiendo..." : "Cambiar Foto"}</button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre real</label>
              <input type="text" required value={profile.displayName} onChange={(e) => setProfile({ ...profile, displayName: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre de usuario (URL)</label>
              <div className="flex rounded-xl border border-gray-300 focus-within:ring-2 focus-within:ring-brand-500 overflow-hidden transition">
                <span className="bg-gray-50 px-4 py-3 text-gray-500 text-sm border-r border-gray-300">ofizio.es/p/</span>
                <input type="text" required value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value.toLowerCase().replace(/[^a-z0-9_-]/g, '') })} className="flex-1 px-4 py-3 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Ciudad</label>
              <input type="text" required value={profile.city} onChange={(e) => setProfile({ ...profile, city: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Profesión</label>
              <select required value={profile.professionId} onChange={(e) => setProfile({ ...profile, professionId: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition bg-white">
                <option value="">Selecciona tu especialidad...</option>
                {Object.entries(PROFESSIONS_DATA).map(([key, data]) => <option key={key} value={key}>{data.icon} {data.name}</option>)}
              </select>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-semibold text-gray-700 mb-2">Número de WhatsApp (Contacto)</label>
              <input type="tel" value={profile.whatsapp} onChange={(e) => setProfile({ ...profile, whatsapp: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition" placeholder="Ej. +34612345678" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Biografía Profesional</label>
            <textarea rows={4} value={profile.bio} onChange={(e) => setProfile({ ...profile, bio: e.target.value })} className="w-full rounded-xl border border-gray-300 px-4 py-3 focus:ring-2 focus:ring-brand-500 outline-none transition resize-none" placeholder="Describe tu experiencia..." />
          </div>

          <div className="flex justify-end pt-6">
            <button type="submit" disabled={isSaving} className="bg-brand-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-brand-700 transition shadow-md disabled:opacity-50">
              {isSaving ? "Guardando..." : "Guardar Cambios"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}