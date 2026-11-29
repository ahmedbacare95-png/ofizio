import Link from "next/link";

export default function Cookies() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <Link href="/" className="text-brand-600 font-semibold hover:underline mb-6 inline-block">&larr; Volver al inicio</Link>
        <h1 className="text-3xl font-bold text-brand-900 mb-6">Política de Cookies</h1>
        
        <div className="space-y-4 text-gray-600 leading-relaxed">
          <p>Este sitio web utiliza cookies para garantizar el correcto funcionamiento de la plataforma y mejorar tu experiencia.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">1. ¿Qué son las cookies?</h2>
          <p>Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo cuando navegas por un sitio web.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">2. Cookies que utilizamos</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Cookies Técnicas (Necesarias):</strong> Utilizamos Firebase para la autenticación (mantener tu sesión iniciada) y para la seguridad de la plataforma. Sin estas cookies, no puedes iniciar sesión.</li>
            <li><strong>Cookies de Terceros:</strong> Stripe puede utilizar cookies para el procesamiento seguro de pagos y prevención de fraudes.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-800 mt-6">3. Cómo desactivar las cookies</h2>
          <p>Puedes configurar tu navegador para bloquear o eliminar las cookies. Sin embargo, ten en cuenta que si desactivas las cookies técnicas, es posible que no puedas iniciar sesión ni usar las funciones principales de OFIZIO.</p>
        </div>
      </div>
    </div>
  );
}