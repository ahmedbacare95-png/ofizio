"use client";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";

export default function AdminPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  
  const [users, setUsers] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const adminEmail = process.env.NEXT_PUBLIC_ADMIN_EMAIL;

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.email !== adminEmail) {
        // إذا لم يكن المدير، يتم طرده
        router.push("/dashboard");
      } else {
        setIsAdmin(true);
        fetchUsers();
      }
    }
  }, [user, loading, router, adminEmail]);

  const fetchUsers = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "public_profiles"));
      const usersData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      // ترتيب المستخدمين: الاحترافيون أولاً
      usersData.sort((a: any, b: any) => {
        if (a.membershipStatus === "professional" && b.membershipStatus !== "professional") return -1;
        if (a.membershipStatus !== "professional" && b.membershipStatus === "professional") return 1;
        return 0;
      });
      setUsers(usersData);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setIsLoadingData(false);
    }
  };

  if (loading || !isAdmin || isLoadingData) return <div className="p-8 text-center">Cargando panel de administración...</div>;

  // إحصائيات سريعة
  const totalUsers = users.length;
  const proUsers = users.filter(u => u.membershipStatus === "professional").length;
  const freeUsers = totalUsers - proUsers;

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        
        {/* الهيدر */}
        <div className="flex items-center justify-between bg-white p-6 rounded-2xl shadow-sm">
          <div>
            <h1 className="text-3xl font-bold text-brand-900">Panel de Administración</h1>
            <p className="text-gray-500 mt-1">{APP_NAME} - Control Total</p>
          </div>
          <Link href="/dashboard" className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg font-medium hover:bg-gray-200 transition">
            Volver al Dashboard
          </Link>
        </div>

        {/* الإحصائيات */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-brand-500">
            <p className="text-sm text-gray-500 font-medium">Total Usuarios</p>
            <p className="text-4xl font-bold text-gray-800 mt-2">{totalUsers}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-green-500">
            <p className="text-sm text-gray-500 font-medium">Usuarios Profesionales</p>
            <p className="text-4xl font-bold text-green-600 mt-2">{proUsers}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border-l-4 border-accent-500">
            <p className="text-sm text-gray-500 font-medium">Usuarios Gratuitos</p>
            <p className="text-4xl font-bold text-accent-600 mt-2">{freeUsers}</p>
          </div>
        </div>

        {/* جدول المستخدمين */}
        <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-bold text-gray-800">Lista de Usuarios</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-sm">
                  <th className="p-4 font-semibold">Nombre</th>
                  <th className="p-4 font-semibold">Usuario</th>
                  <th className="p-4 font-semibold">Ciudad</th>
                  <th className="p-4 font-semibold">Estado</th>
                  <th className="p-4 font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td className="p-4 font-medium text-gray-800">{u.displayName || "Sin nombre"}</td>
                    <td className="p-4 text-gray-500">@{u.username || "sin_usuario"}</td>
                    <td className="p-4 text-gray-500">{u.city || "-"}</td>
                    <td className="p-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                        u.membershipStatus === "professional" 
                          ? "bg-green-100 text-green-700" 
                          : "bg-gray-100 text-gray-600"
                      }`}>
                        {u.membershipStatus === "professional" ? "PRO" : "FREE"}
                      </span>
                    </td>
                    <td className="p-4">
                      <a href={`/p/${u.username}`} target="_blank" className="text-brand-600 hover:text-brand-800 text-sm font-medium">
                        Ver Perfil
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}