"use client";
import Link from "next/link";
import { PROFESSIONS_DATA } from "@/lib/professions";
import PublicNavbar from "@/components/PublicNavbar";

export default function CategoriesPage() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans">
      <PublicNavbar />
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Explorar Categorías</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Object.entries(PROFESSIONS_DATA).map(([key, data]) => (
            <Link 
              key={key} 
              href={`/profesionales?cat=${key}`}
              className="bg-white rounded-2xl p-8 text-center shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition duration-300 flex flex-col items-center justify-center group"
            >
              <div className="text-5xl mb-4 group-hover:scale-110 transition">{data.icon}</div>
              <h3 className="font-bold text-gray-800 text-lg">{data.name}</h3>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}