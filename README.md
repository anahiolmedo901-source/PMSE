# PMSE · Sitio web

Sitio de Plumber Municipal Sewer Equipment, Inc. (Gardena, CA), bilingüe ES/EN.
Hecho con Next.js 16 (App Router), TypeScript estricto, Tailwind CSS 4 y Zod.

## Comandos

```bash
npm install
npm run dev         # http://localhost:3000
npm run typecheck
npm run lint
npm test            # pruebas unitarias (Vitest)
npm run build
npm run test:e2e    # pruebas en navegador (Playwright); necesita el build
```

## Dónde está cada cosa

- `src/data/catalog.ts`: categorías, productos y diapositivas del carrusel.
- `src/lib/catalog.ts`: funciones para leer el catálogo desde Supabase (sin Supabase, usa `src/data/catalog.ts`).
- `src/lib/site.ts`: teléfonos, correo, dirección y la dirección pública del sitio (`NEXT_PUBLIC_SITE_URL`).
- `src/lib/seo.ts`, `src/app/sitemap.ts`, `src/app/robots.ts`: canonical, hreflang, sitemap y robots.
- `tests/unit/` y `tests/e2e/`: pruebas.
- `src/i18n/dictionaries.ts`: textos del sitio en español e inglés.
- `src/app/[lang]/`: páginas (inicio, catálogo, ficha, cotización y contacto).
- `src/components/Cart.tsx`: carrito (botón del encabezado y panel lateral). Los equipos elegidos se guardan en el navegador del visitante (`src/lib/quote-store.ts`); «Solicitar cotización» lleva al formulario de `/cotizacion`.
- `src/app/api/`: rutas que reciben la cotización y el mensaje de contacto (validadas con Zod).
- `src/app/admin/`: panel de administración (`/admin`); sus acciones están en `src/app/admin/acciones/`.
- `src/lib/admin/textos.ts`: textos del panel en español e inglés.

## Fotos de los equipos

Las fotos se suben desde el panel: **Productos → (producto) → Subir fotos**, y las del carrusel en **Carrusel → Cambiar imagen**. Se aceptan JPG, PNG, WebP y AVIF de hasta 10 MB. Al guardarlas se enderezan según la cámara, se reducen a 2400 px como máximo y se pasan a WebP.

**Versión MySQL / Hostinger:** se guardan en la carpeta `UPLOADS_DIR` del servidor y se ven en `/fotos/...`. Esa carpeta debe estar **fuera** de la carpeta de la app (por ejemplo `/home/usuario/pmse-fotos`) para que no se borre al volver a publicar. Sin `UPLOADS_DIR` se usa `./uploads` (para trabajar en local; no se sube a GitHub).

Para pasar las fotos que ya están en Supabase a esa carpeta (se puede repetir; salta las que ya están):

```bash
npm run fotos:copiar                 # a UPLOADS_DIR o ./uploads
npm run fotos:copiar -- C:/otra/ruta
```

Las rutas quedan iguales que en la base, así que los datos de `npm run mysql:exportar` ya apuntan a esos archivos. Usa las claves de Supabase de `.env.local`.

Sin Supabase también se pueden poner a mano:

1. Copia las fotos en `public/catalogo/<slug-del-producto>/` (por ejemplo `public/catalogo/camion-combinado-v311hna/1.webp`).
2. En `src/data/catalog.ts`, pon las rutas en `images` del producto, por ejemplo `images: ["/catalogo/camion-combinado-v311hna/1.webp"]`.
3. Las categorías y el carrusel usan el campo `image` de la misma forma.

Mientras falte una foto, el sitio muestra un recuadro gris con el logo y la leyenda «Foto pendiente».

## Base de datos (Supabase)

Mientras no exista `.env.local`, el sitio usa los datos locales de `src/data/catalog.ts`.

Para conectarlo:

1. Crea un proyecto en supabase.com.
2. En el SQL Editor ejecuta, en este orden, los archivos de `supabase/migrations/` y luego `supabase/seed.sql`.
   Con la CLI de Supabase: `supabase link --project-ref <ref>` y `supabase db push --remote --include-seed`.
3. Copia `.env.example` como `.env.local`, quita el `#` de las variables de Supabase y llena la URL y las dos claves (Project Settings → API).
4. Reinicia `npm run dev`.

Si cambias el catálogo en `src/data/catalog.ts`, regenera los datos semilla con `npm run db:seed-sql`.

## Panel de administración (`/admin`)

- **Resumen:** cotizaciones nuevas, productos publicados (y cuántos les falta inglés), slides activos y tasa de cierre de 30 días.
- **Productos:** crear, editar en ES/EN, publicar o dejar en borrador, subir fotos y archivar.
- **Carrusel:** textos ES/EN, imagen, orden y activo/pausado.
- **Secciones:** mostrar u ocultar las secciones de la página de inicio.
- **Cotizaciones:** bandeja con filtro por estado, detalle, estado y notas internas.
- **Usuarios** (solo administrador): dar acceso, cambiar perfil y quitar acceso.

Los cambios se ven en el sitio al momento (caché con la etiqueta `catalogo`).

Perfiles (columna `role` de la tabla `users` en MySQL): `admin` (administrador: todo) y `manager` (gerente: cotizaciones, productos, carrusel y secciones; sin Usuarios ni Ajustes). `NULL` = sin acceso.

El panel necesita `DATABASE_URL` (MySQL / MariaDB). Las contraseñas se guardan cifradas con scrypt (nunca en texto) y la sesión dura 14 días en una cookie que solo viaja a `/admin`. Al cambiar la contraseña se cierran las demás sesiones de esa persona. Tras 10 intentos fallidos en 15 minutos desde la misma IP, el inicio de sesión se bloquea un rato.

### Dar acceso a alguien

Lo normal es hacerlo desde **Panel → Usuarios**: genera un enlace de un solo uso (vence en 3 días) para que la persona ponga su contraseña. Si el correo está configurado se lo manda; si no, se copia y se le envía.

Desde la terminal, para el primer administrador o si nadie puede entrar:

```bash
npm run admin:crear -- correo@empresa.com                       # administrador
npm run admin:crear -- correo@empresa.com manager "Nombre"      # gerente
```

Pide la contraseña dos veces sin mostrarla. Si la cuenta ya existe le cambia la contraseña y el perfil. Usa `DATABASE_URL` de `.env.local`.

«¿Olvidaste tu contraseña?» manda un enlace por correo (vence en 1 hora) cuando el correo está configurado; mientras no lo esté, un administrador da un enlace nuevo desde **Usuarios** (quitar acceso y volver a darlo).

## Correos y anti-spam

**Correos.** Salen por SMTP (versión Hostinger) o por Resend (versión Vercel):

- **SMTP con el correo de Hostinger:** crea un buzón en hPanel → Correos (por ejemplo `cotizaciones@tu-dominio.com`) y pon `SMTP_HOST=smtp.hostinger.com`, `SMTP_PORT=465`, `SMTP_USER` (el buzón) y `SMTP_PASS` (su contraseña). El remitente es ese mismo buzón (`EMAIL_FROM` opcional, con el mismo correo). Si está `SMTP_HOST`, se usa SMTP aunque también haya clave de Resend.
- **Resend:** `RESEND_API_KEY` y `EMAIL_FROM`.

Con cualquiera de los dos:

- Cada cotización manda un aviso a todos los administradores y gerentes, más los correos adicionales de **Panel → Ajustes** (con botón para abrirla en el panel), y una confirmación al cliente en su idioma con su folio. Salen después de responder al cliente: si el correo falla, la cotización ya está guardada.
- El formulario de contacto manda el mensaje a esos mismos destinatarios. Como no se guarda en la base, si el correo no sale el visitante ve un aviso para llamar.
- En **Ajustes** está el botón «Enviar correo de prueba».

Con Resend, sin dominio verificado se usa `EMAIL_FROM=PMSE <onboarding@resend.dev>`, que **solo entrega al correo con el que se abrió la cuenta de Resend**: sirve para recibir los avisos, pero las confirmaciones a clientes no salen. Al comprar el dominio: verifícalo en Resend (registros DNS) y cambia `EMAIL_FROM`, por ejemplo `PMSE <cotizaciones@tu-dominio.com>`.

**Anti-spam (Cloudflare Turnstile).** Con `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY`, los formularios de cotización y contacto muestran la verificación y el servidor la comprueba. La clave pública se incluye al compilar: después de ponerla hay que volver a correr `npm run build` (o reiniciar `npm run dev`). Sin claves, los formularios funcionan sin verificación.

Para probar sin cuentas reales: Cloudflare publica claves de prueba (`1x00000000000000000000AA` / `1x0000000000000000000000000000000AA`). Para el correo, `SMTP_HOST=127.0.0.1`, `SMTP_PORT=2525` y `SMTP_SECURE=false` apuntan a un servidor SMTP local de pruebas; `RESEND_API_URL` hace lo mismo con uno que imite a Resend.

### «¿Olvidaste tu contraseña?»

El botón del login manda, con el mismo correo de arriba, un enlace de un solo uso que vence en 1 hora. La dirección del enlace sale de `NEXT_PUBLIC_SITE_URL`, así que debe ser la del dominio público. Siempre responde lo mismo, exista o no la cuenta, para no revelar qué correos tienen acceso. Sin correo configurado, el login pide a la persona que le solicite un enlace nuevo a un administrador.

Sin Supabase, en producción el formulario de cotización responde con error en lugar de fingir que se envió.

## Calidad

- **Pruebas unitarias** (`npm test`): validación de formularios, plantillas de correo (escapado de HTML),
  canonical/hreflang y límite de envíos.
- **Pruebas en navegador** (`npm run test:e2e`), en escritorio y móvil: cambio de idioma, filtros del catálogo,
  envío de cotización y contacto (los envíos se simulan, no escriben en la base), acceso al panel sin sesión,
  canonical/hreflang, sitemap y robots, y revisión WCAG 2.1 AA con axe en cada página pública.
  En local usan Microsoft Edge; en CI, el Chromium de Playwright.
- **CI** (`.github/workflows/ci.yml`): en cada push a `main`/`dev` y en cada pull request corre lint, tipos,
  pruebas unitarias, build y pruebas en navegador. No necesita secretos.
- **Rendimiento** (Lighthouse móvil, servidor local, diciembre 2026): LCP 1.7–2.3 s con red 4G lenta real,
  CLS ≈ 0, puntaje 95–98; accesibilidad, buenas prácticas y SEO en 100.

## SEO

- Define `NEXT_PUBLIC_SITE_URL` (por ejemplo `https://www.tu-dominio.com`) cuando tengas dominio.
  Sin ella, en Vercel se usa la dirección de producción del proyecto.
- Cada página pública tiene canonical y versiones `es`, `en` y `x-default` (español).
- `/sitemap.xml` lista las páginas y fichas en los dos idiomas. `/robots.txt` excluye el panel, la API y la lista de cotización.
- Las fichas llevan datos estructurados `Product` y la página de contacto `LocalBusiness`.

## Publicación y mantenimiento

- [docs/DESPLIEGUE.md](docs/DESPLIEGUE.md): lista del día del lanzamiento, Vercel, variables, dominio, Resend, Turnstile y Search Console. `npm run lanzamiento:verificar` revisa la configuración y el sitio publicado.
- [docs/RESPALDOS.md](docs/RESPALDOS.md): copias de seguridad (`npm run respaldo`) y cómo restaurarlas.
- [docs/GUIA-PANEL.md](docs/GUIA-PANEL.md): guía corta del panel para el equipo de PMSE.
- [docs/XAMPP.md](docs/XAMPP.md): probar la versión MySQL (la de Hostinger) en tu computadora con XAMPP y phpMyAdmin.
- [docs/HOSTINGER.md](docs/HOSTINGER.md): publicar la versión MySQL en Hostinger, paso a paso, y cambiar el dominio sin dejar el sitio caído.
