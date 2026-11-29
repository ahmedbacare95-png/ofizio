import Link from "next/link";

export default function AvisoLegal() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <Link href="/" className="text-brand-600 font-semibold hover:underline mb-6 inline-block">&larr; Volver al inicio</Link>
        <h1 className="text-3xl font-bold text-brand-900 mb-6">Aviso Legal</h1>
        
        <div className="space-y-4 text-gray-600 leading-relaxed">
          <h2 className="text-xl font-bold text-gray-800 mt-6">1. Datos del Titular</h2>
          <p>En cumplimiento del artículo 10 de la Ley 34/2002 (LSSI-CE), se informa que este sitio web <strong>OFIZIO</strong> es propiedad de:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Titular:</strong> Ahmed bachare</li>
            <li><strong>NIF/NIE:</strong> <span className="text-red-500 font-bold">[PENDIENTE DE OBTENER - INSERTAR AQUÍ TU NIF/NIE ANTES DE LANZAR]</span></li>
            <li><strong>Domicilio:</strong> <span className="text-red-500 font-bold">[INSERTAR CALLE, NÚMERO Y CÓDIGO POSTAL AQUÍ]</span>, Lleida, España</li>
            <li><strong>Correo electrónico:</strong> ahmedbachare95@gmail.com</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-800 mt-6">2. Objeto</h2>
          <p>OFIZIO es una plataforma digital que conecta a profesionales y artesanos con clientes potenciales, permitiendo a los profesionales mostrar su portafolio de trabajos y servicios.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">3. Propiedad Intelectual</h2>
          <p>Todos los contenidos de este sitio web (textos, imágenes, logotipos, diseño) son propiedad exclusiva del titular o de terceros que han autorizado su uso. Queda prohibida su reproducción sin autorización expresa.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">4. Responsabilidad</h2>
          <p>El titular no se hace responsable del mal uso que se realice de los contenidos de esta página web ni de los daños derivados de dicho uso. Las relaciones contractuales entre profesionales y clientes son responsabilidad exclusiva de ambas partes.</p>
        </div>
      </div>
    </div>
  );
}