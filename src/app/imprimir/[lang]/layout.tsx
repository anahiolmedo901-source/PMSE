import type { Metadata } from "next";
import { Barlow_Condensed, JetBrains_Mono, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import { isLocale, locales } from "@/i18n/config";
import "../../globals.css";

const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains" });

export const metadata: Metadata = { robots: { index: false, follow: false } };

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Raíz aparte (sin encabezado ni pie del sitio): solo sirve para generar el catálogo en PDF. */
export default async function ImprimirLayout({ children, params }: LayoutProps<"/imprimir/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang} className={`${barlow.variable} ${poppins.variable} ${jetbrains.variable}`}>
      <body className="font-body">{children}</body>
    </html>
  );
}
