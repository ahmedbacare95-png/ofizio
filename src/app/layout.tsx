import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/contexts/AuthContext";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "OFIZIO - Tu talento profesional",
  description: "Descubre profesionales y artesanos en España, conoce sus trabajos y contacta fácilmente.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={inter.className}> {/* ✅ تم استخدام className بدلاً من variable */}
      <body>
        <AuthProvider>
          {children}
          
          <footer className="bg-white border-t border-gray-100 py-8 mt-12">
            <div className="max-w-6xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-gray-500">
              <p>&copy; {new Date().getFullYear()} OFIZIO. Todos los derechos reservados.</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link href="/aviso-legal" className="hover:text-brand-600 transition">Aviso Legal</Link>
                <Link href="/privacidad" className="hover:text-brand-600 transition">Privacidad</Link>
                <Link href="/cookies" className="hover:text-brand-600 transition">Cookies</Link>
                <Link href="/terminos" className="hover:text-brand-600 transition">Términos</Link>
              </div>
            </div>
          </footer>

        </AuthProvider>
      </body>
    </html>
  );
}