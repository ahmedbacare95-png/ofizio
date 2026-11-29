import Link from "next/link";

export default function Privacidad() {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
        <Link href="/" className="text-brand-600 font-semibold hover:underline mb-6 inline-block">&larr; Volver al inicio</Link>
        <h1 className="text-3xl font-bold text-brand-900 mb-6">Política de Privacidad</h1>
        
        <div className="space-y-4 text-gray-600 leading-relaxed">
          <p>En OFIZIO, nos tomamos muy en serio tu privacidad. Esta política explica cómo recopilamos, usamos y protegemos tus datos personales de acuerdo con el RGPD (UE) 2016/679 y la LOPDGDD 3/2018.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">1. ¿Quién es el Responsable del Tratamiento?</h2>
          <p>El responsable del tratamiento de tus datos es <strong>Ahmed bachare</strong>. Para cualquier duda relacionada con tu privacidad, puedes contactar con nosotros en: <strong>ahmedbachare95@gmail.com</strong>.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">2. ¿Qué datos recopilamos?</h2>
          <ul className="list-disc pl-6 space-y-1">
            <li><strong>Datos de registro:</strong> Nombre, correo electrónico y contraseña (gestionados de forma segura a través de Firebase).</li>
            <li><strong>Datos del perfil profesional:</strong> Fotografías de trabajos, descripción, categoría profesional y ubicación (ciudad).</li>
            <li><strong>Datos de pago:</strong> Gestionados exclusivamente por Stripe. OFIZIO no almacena ni tiene acceso a los números de tarjeta de crédito.</li>
          </ul>

          <h2 className="text-xl font-bold text-gray-800 mt-6">3. Finalidad del Tratamiento</h2>
          <p>Utilizamos tus datos para permitir la creación de tu perfil, mostrar tus trabajos a otros usuarios, gestionar tu suscripción (si eres PRO) y enviarte comunicaciones relacionadas con el servicio.</p>

          <h2 className="text-xl font-bold text-gray-800 mt-6">4. Tus Derechos</h2>
          <p>Tienes derecho a acceder, rectificar, suprimir tus datos, limitar u oponerte a su tratamiento. Puedes ejercer estos derechos enviando un correo a ahmedbachare95@gmail.com. También puedes eliminar tu cuenta directamente desde la configuración de tu perfil.</p>
        </div>
      </div>
    </div>
  );
}