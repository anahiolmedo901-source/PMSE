import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-3xl flex-1 flex-col items-start justify-center gap-gutter-md px-gutter-md py-section">
      <span className="font-mono text-mono-md text-primary">404</span>
      <h1 className="font-display text-headline-lg uppercase">Página no encontrada · Page not found</h1>
      <Link href="/es/catalogo" className="rounded bg-secondary px-6 py-3 font-body text-label-sm uppercase text-on-secondary hover:bg-secondary-hover">
        Ver catálogo · View catalog
      </Link>
    </main>
  );
}
