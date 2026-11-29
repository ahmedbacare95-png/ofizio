"use client";
import Link from "next/link";
import { APP_NAME } from "@/lib/constants";
import { useAuth } from "@/contexts/AuthContext";

export default function PublicNavbar() {
  const { user } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
        <Link href="/" className="text-2xl font-black text-brand-700 tracking-tighter flex items-center gap-2">
           <span className="text-3xl">🛠️</span> {APP_NAME}
        </Link>
        <div className="hidden md:flex space-x-8 text-sm font-medium text-gray-600">
          <Link href="/" className="text-brand-600 font-bold hover:text-brand-700 transition">Inicio</Link>
          <Link href="/profesionales" className="hover:text-brand-600 transition">Profesionales</Link>
          <Link href="/categorias" className="hover:text-brand-600 transition">Categorías</Link>
        </div>
        <div className="flex items-center gap-4">
          {user ? (
            <Link href="/dashboard" className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 transition">
              Mi Panel
            </Link>
          ) : (
            <>
              <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-brand-600">Iniciar Sesión</Link>
              <Link href="/register" className="rounded-full bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500 transition">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}