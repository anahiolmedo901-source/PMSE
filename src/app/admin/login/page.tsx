import type { Metadata } from "next";
import Image from "next/image";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LangSwitch } from "@/components/admin/LangSwitch";
import { LoginForm } from "@/components/admin/LoginForm";
import { getCurrentUser } from "@/lib/admin/auth";
import { getAdminDictionary, getAdminLang } from "@/lib/admin/textos";

export const metadata: Metadata = { title: "Login" };

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const lang = await getAdminLang();
  const t = getAdminDictionary(lang);
  const formTexts = { email: t.login.email, pass: t.login.pass, btn: t.login.btn, sending: t.login.sending, forgot: t.login.forgot };

  return (
    <main lang={lang} className="flex min-h-screen w-full items-center justify-center bg-carbon-deep p-gutter-md text-on-carbony">
      <div className="flex w-full max-w-md flex-col gap-gutter-md rounded border border-outline-variant bg-surface p-gutter-lg text-on-surface md:p-gutter-xl">
        <div className="flex items-center justify-between">
          <Image src="/brand/pmse-logo.png" alt="PMSE" width={127} height={48} className="h-9 w-auto" priority />
          <LangSwitch lang={lang} label={t.nav.lang} />
        </div>
        <div>
          <h1 className="font-display text-headline-lg uppercase">{t.login.title}</h1>
          <p className="font-body text-body-md text-on-surface-variant">{t.login.sub}</p>
        </div>
        {/* El aviso de ?error= depende de la URL: se lee dentro de <Suspense>. */}
        <Suspense fallback={<LoginForm t={formTexts} />}>
          <LoginWithError searchParams={searchParams} t={t} formTexts={formTexts} />
        </Suspense>
      </div>
    </main>
  );
}

async function LoginWithError({
  searchParams,
  t,
  formTexts,
}: {
  searchParams: PageProps<"/admin/login">["searchParams"];
  t: ReturnType<typeof getAdminDictionary>;
  formTexts: Parameters<typeof LoginForm>[0]["t"];
}) {
  const { error } = await searchParams;
  // Con sesión vigente no tiene caso volver a entrar.
  if (!error && (await getCurrentUser())?.role) redirect("/admin");
  const initialError = error === "enlace" ? t.login.linkError : error === "sin-acceso" ? t.login.noAccess : undefined;
  return <LoginForm t={formTexts} initialError={initialError} />;
}
