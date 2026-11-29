import Link from "next/link";

export default function Terminos() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <Link href="/" className="text-brand-600 font-semibold hover:underline mb-6 inline-block">&larr; Volver al inicio</Link>
        <h1 className="text-3xl font-bold text-brand-900 mb-6">Términos y Condiciones</h1>
        
        <div className="space-y-4 text-gray-600 leading-relaxed">
          <h2 className="text-xl font-bold text-gray-800 mt-6">1. Aceptación de los Términos</h2>
          <p>Al acceder y utilizar OFIZIO, aceptas estar sujeto a estos términos. Si no estás de acuerdo, por favor no utilices la plataforma.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">2. Uso de la Plataforma</h2>
          <p>OFIZIO es un directorio que permite a profesionales exponer sus trabajos. Los profesionales son los únicos responsables de la veracidad de sus perfiles, fotografías y servicios ofrecidos. OFIZIO no intermedia en los pagos entre profesionales y clientes finales.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">3. Suscripciones y Pagos (Plan PRO)</h2>
          <p>El plan PRO tiene un coste de 5€ anuales, gestionado a través de Stripe. Las suscripciones se renuevan automáticamente a menos que se cancelen antes de la fecha de renovación. Puedes cancelar tu suscripción en cualquier momento desde tu panel de control.</p>
          
          <h2 className="text-xl font-bold text-gray-800 mt-6">4. Conducta del Usuario</h2>
          <p>Queda prohibido subir contenido ilegal, ofensivo, o que infrinja derechos de autor. OFIZIO se reserva el derecho de eliminar cualquier perfil o contenido que viole estas normas sin previo aviso.</p>
        </div>
      </div>
    </div>
  );
}