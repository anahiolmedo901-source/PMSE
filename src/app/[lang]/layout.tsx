import type { Metadata } from "next";
import { Barlow_Condensed, JetBrains_Mono, Poppins } from "next/font/google";
import { notFound } from "next/navigation";
import { FloatingActions } from "@/components/FloatingActions";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Toaster } from "@/components/Toaster";
import { isLocale, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { site } from "@/lib/site";
import "../globals.css";

const barlow = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-poppins" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-jetbrains" });

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDictionary(lang);
  return {
    metadataBase: new URL(site.url),
    title: { default: t.meta.title, template: `%s · PMSE` },
    description: t.meta.description,
    alternates: { languages: { es: "/es", en: "/en" } },
    openGraph: { siteName: site.company, locale: lang === "es" ? "es_US" : "en_US", type: "website" },
  };
}

export default async function RootLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang);

  return (
    <html lang={lang} className={`${barlow.variable} ${poppins.variable} ${jetbrains.variable}`}>
      <body className="flex min-h-screen flex-col font-body">
        <a
          href="#contenido"
          className="sr-only z-50 rounded bg-secondary px-4 py-2 text-on-secondary focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {lang === "es" ? "Saltar al contenido" : "Skip to content"}
        </a>
        <Header lang={lang} t={{ nav: t.nav, header: t.header }} />
        <div id="contenido" className="flex flex-1 flex-col">
          {children}
        </div>
        <Footer lang={lang} t={t} />
        <FloatingActions lang={lang} t={t} />
        <Toaster />
      </body>
    </html>
  );
}
