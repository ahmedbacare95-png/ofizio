import Link from "next/link";
import { APP_NAME, APP_TAGLINE, PROFESSIONAL_PRICE_EUR } from "@/lib/constants";
export default function HomePage() {
  return (
    <main className="min-h-screen">
      <header className="border-b border-ink-100">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-baseline gap-2">
            <span className="text-xl font-bold text-brand-700">{APP_NAME}</span>
            <span className="hidden text-xs text-ink-500 sm:inline">{APP_TAGLINE}</span>
          </div>
          <nav className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-ink-700 hover:text-brand-600">Iniciar sesión</Link>
            <Link href="/register" className="btn-primary">Crear cuenta gratis</Link>
          </nav>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-ink-900 sm:text-5xl md:text-6xl">Tu trabajo habla por ti.</h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-500">Crea tu identidad profesional digital, muestra tus trabajos y comparte tu perfil con un enlace y un código QR. Empieza gratis.</p>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
          <Link href="/register" className="btn-primary">Empezar gratis</Link>
          <Link href="#pro" className="btn-secondary">Profesional por {PROFESSIONAL_PRICE_EUR}€/año</Link>
        </div>
      </section>
    </main>
  );
}
