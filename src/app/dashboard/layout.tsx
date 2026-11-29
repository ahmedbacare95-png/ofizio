"use client";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { APP_NAME } from "@/lib/constants";
import { useEffect } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  // حماية الصفحات (إذا لم يسجل الدخول يرجع للرئيسية)
  useEffect(() => {
    if (!loading && !user) router.push("/login");
  }, [user, loading, router]);

  if (loading) return <div className="min-h-screen flex items-center justify-center">Cargando...</div>;
  if (!user) return null;

  const menuItems = [
    { name: "Inicio", path: "/dashboard", icon: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" },
    { name: "Mis Trabajos", path: "/dashboard/projects", icon: "M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" },
    { name: "Mi Perfil", path: "/dashboard/profile", icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
    { name: "Referidos", path: "/dashboard/referrals", icon: "M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" },
  ];

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* Sidebar */}
      <aside className="w-64 bg-brand-900 text-white flex-col hidden md:flex shrink-0 shadow-lg z-20">
        <div className="h-20 flex items-center px-6 border-b border-white/10">
          <Link href="/" className="text-2xl font-black text-accent-500 tracking-tighter hover:scale-105 transition-transform">
            {APP_NAME}
          </Link>
        </div>
        
        {/* زر الرجوع للرئيسية */}
        <div className="px-3 pt-4 pb-2">
          <Link href="/" className="flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm bg-brand-800 text-gray-200 hover:text-white hover:bg-brand-700 transition border border-white/10">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path></svg>
            Volver a la página principal
          </Link>
        </div>

        <nav className="flex-1 py-2 space-y-2 px-3">
          {menuItems.map((item) => (
            <Link key={item.path} href={item.path} className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${pathname === item.path ? "bg-brand-800 text-white font-medium border-l-4 border-accent-500" : "text-gray-400 hover:text-white hover:bg-white/5"}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon}></path></svg>
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="mb-4 px-2 text-sm text-gray-400 truncate">
            {user.email}
          </div>
          <button onClick={async () => { await logout(); router.push("/"); }} className="w-full text-left px-4 py-2 text-sm text-gray-400 hover:text-red-400 transition flex items-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto flex flex-col relative">
        <header className="bg-white h-20 px-8 flex items-center justify-between border-b border-gray-200 sticky top-0 z-10 shrink-0 shadow-sm">
           <div className="text-lg font-bold text-gray-800">Panel de Control</div>
           <Link href="/" className="md:hidden text-sm font-semibold text-brand-600">
             ← Inicio
           </Link>
        </header>
        <div className="p-8 max-w-6xl mx-auto w-full">{children}</div>
      </main>
    </div>
  );
}