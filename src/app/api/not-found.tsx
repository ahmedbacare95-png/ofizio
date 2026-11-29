import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4">
      <div className="text-center max-w-md">
        <div className="flex justify-center mb-6">
          <div className="bg-brand-100 p-6 rounded-full text-6xl">
            🛠️
          </div>
        </div>

        <h1 className="text-6xl font-extrabold text-brand-900 mb-4">404</h1>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Página no encontrada</h2>
        <p className="text-gray-500 mb-8">
          Lo sentimos, el enlace que buscas no existe, ha sido movido o está temporalmente fuera de servicio.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 bg-brand-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-700 transition shadow-sm"
          >
            🏠 Volver al Inicio
          </Link>
          
          <Link
            href="/profesionales"
            className="inline-flex items-center justify-center gap-2 bg-white text-gray-700 border border-gray-300 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition shadow-sm"
          >
            👥 Ver Profesionales
          </Link>
        </div>
      </div>
    </div>
  );
}