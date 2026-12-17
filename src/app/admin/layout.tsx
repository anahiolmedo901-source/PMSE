import type { Metadata } from "next";
import { Barlow_Condensed, JetBrains_Mono, Poppins } from "next/font/google";
import { Suspense } from "react";
import "../globals.css";

const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: { default: "Panel PMSE", template: "%s · Panel PMSE" },
  robots: { index: false, follow: false },
};

/** Raíz del panel. Todo lo de adentro depende de la sesión, por eso va en Suspense. */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="es" className={`${barlow.variable} ${poppins.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-surface-container-low font-body text-on-surface">
        <Suspense fallback={<AdminLoading />}>{children}</Suspense>
      </body>
    </html>
  );
}

function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status" aria-live="polite">
      <span className="font-body text-label-sm uppercase tracking-widest text-on-surface-variant">Cargando… / Loading…</span>
    </div>
  );
}
