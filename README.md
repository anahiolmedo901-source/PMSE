# PMSE · Sitio web

Sitio de Plumber Municipal Sewer Equipment, Inc. (Gardena, CA), bilingüe ES/EN.
Hecho con Next.js 16 (App Router), TypeScript estricto, Tailwind CSS 4 y Zod.

## Comandos

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm run lint
npm run build
```

## Dónde está cada cosa

- `src/data/catalog.ts`: categorías, productos y diapositivas del carrusel.
- `src/lib/catalog.ts`: funciones para leer el catálogo (en la fase de base de datos se conectan a Supabase).
- `src/lib/site.ts`: teléfonos, correo y dirección.
- `src/i18n/dictionaries.ts`: textos del sitio en español e inglés.
- `src/app/[lang]/`: páginas (inicio, catálogo, ficha, cotización y contacto).
- `src/app/api/`: rutas que reciben la cotización y el mensaje de contacto (validadas con Zod).

## Fotos de los equipos

Todavía no hay fotos reales. Para agregarlas:

1. Copia las fotos en `public/catalogo/<slug-del-producto>/` (por ejemplo `public/catalogo/vac-con-v311hna/1.webp`).
2. En `src/data/catalog.ts`, pon las rutas en `images` del producto, por ejemplo `images: ["/catalogo/vac-con-v311hna/1.webp"]`.
3. Las categorías y el carrusel usan el campo `image` de la misma forma.

Mientras falte una foto, el sitio muestra un recuadro gris con el logo y la leyenda «Foto pendiente».

## Base de datos (Supabase)

Mientras no exista `.env.local`, el sitio usa los datos locales de `src/data/catalog.ts`.

Para conectarlo:

1. Crea un proyecto en supabase.com.
2. En el SQL Editor ejecuta, en este orden:
   `supabase/migrations/20261216000001_esquema.sql`, `supabase/migrations/20261216000002_seguridad.sql` y `supabase/seed.sql`.
3. Copia `.env.example` como `.env.local` y llena la URL y las dos claves (Project Settings → API).
4. Reinicia `npm run dev`.

Si cambias el catálogo en `src/data/catalog.ts`, regenera los datos semilla con `npm run db:seed-sql`.

Roles del panel (columna `role` de `profiles`): `admin` (todo), `editor` (contenido y productos), `sales` (cotizaciones) y `viewer` (sin acceso, valor por defecto al registrarse). El primer admin se asigna a mano en el SQL Editor:

```sql
update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'TU-CORREO');
```

Sin Supabase, en producción el formulario de cotización responde con error en lugar de fingir que se envió.
