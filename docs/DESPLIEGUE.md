# Publicar el sitio (Vercel)

## Día del lanzamiento: lista en orden

1. Comprar el dominio (por ejemplo en Vercel → Domains, Cloudflare o Namecheap).
2. Unir las ramas de las fases en `main` (el sitio de producción sale de `main`).
3. Crear el proyecto en Vercel y poner las variables (pasos 1 y 2). Desplegar.
4. Conectar el dominio en Vercel y crear sus registros DNS (paso 4).
5. Resend: agregar y verificar el dominio; crear la clave y poner `EMAIL_FROM` (pasos 2 y 4).
6. Supabase: Site URL, Redirect URLs y correo SMTP con Resend (pasos 3 y 3b).
7. Turnstile: agregar el dominio a los Hostnames del widget.
8. Volver a desplegar en Vercel (las variables `NEXT_PUBLIC_*` se leen al compilar).
9. Revisar todo con el verificador, usando un archivo con los mismos valores que Vercel
   (por ejemplo `.env.produccion`, que no se sube a git):

   ```bash
   npm run lanzamiento:verificar -- .env.produccion             # configuración
   npm run lanzamiento:verificar -- .env.produccion --en-linea  # además, el sitio publicado
   ```

10. Prueba real: enviar una cotización desde «Mi cotización», confirmar que llega el aviso a
    administradores y gerentes y la confirmación al cliente; marcarla como «Perdida».
11. Google Search Console: verificar el dominio y enviar el sitemap (paso 4.6).
12. Hacer la primera copia de seguridad: `npm run respaldo`.

El sitio se publica en Vercel desde este repositorio de GitHub. Cada push a `main`
actualiza el sitio; cada pull request recibe una dirección de vista previa.

## 1. Crear el proyecto en Vercel

1. En vercel.com → **Add New… → Project**, importa el repositorio `PMSE`.
2. Framework: Next.js (lo detecta solo). No cambies los comandos de build.
3. La región de las funciones ya está fijada en `vercel.json` (`sfo1`, San Francisco),
   junto a la base de datos de Supabase (us-west-1).

## 2. Variables de entorno

En **Settings → Environment Variables** (Production y Preview):

| Variable | Valor | Secreta |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | no |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | clave pública (anon / publishable) | no |
| `SUPABASE_SERVICE_ROLE_KEY` | clave secreta (service_role / secret) | **sí** |
| `NEXT_PUBLIC_SITE_URL` | `https://www.tu-dominio.com` (sin barra final). Mientras no haya dominio, déjala vacía: se usa la dirección `*.vercel.app` | no |
| `RESEND_API_KEY` | resend.com → API Keys | **sí** |
| `EMAIL_FROM` | `PMSE <cotizaciones@tu-dominio.com>` cuando el dominio esté verificado en Resend | no |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Cloudflare → Turnstile | no |
| `TURNSTILE_SECRET_KEY` | Cloudflare → Turnstile | **sí** |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | opcional: código «Etiqueta HTML» de Google Search Console | no |

Marca las secretas como *Sensitive*. Nunca les pongas el prefijo `NEXT_PUBLIC_`.
Las variables `NEXT_PUBLIC_*` se leen al compilar: si cambias una, vuelve a desplegar.

Sin Resend, el formulario de contacto responde «no disponible» en producción (las
cotizaciones sí se guardan). Sin Turnstile, los formularios funcionan sin verificación anti-spam.

## 3. Supabase: direcciones permitidas para el inicio de sesión

Supabase → **Authentication → URL Configuration**:

- **Site URL**: la dirección pública (`https://www.tu-dominio.com` o la de `vercel.app`).
- **Redirect URLs**: agrega
  - `https://www.tu-dominio.com/admin/auth/confirm`
  - `https://TU-PROYECTO.vercel.app/admin/auth/confirm`
  - `http://localhost:3000/admin/auth/confirm` (para trabajar en local)

Sin esto, los enlaces de «¿Olvidaste tu contraseña?» y los de `npm run admin:acceso` no funcionan.

## 3b. Correos de Supabase con tu dominio (recomendado)

El correo de «¿Olvidaste tu contraseña?» lo manda Supabase, que por defecto tiene un límite
muy bajo de envíos. Con el dominio ya verificado en Resend:

Supabase → **Authentication → Emails → SMTP Settings** → *Enable custom SMTP*:

| Campo | Valor |
| --- | --- |
| Sender email | `no-responder@tu-dominio.com` |
| Sender name | `PMSE` |
| Host | `smtp.resend.com` |
| Port | `465` |
| Username | `resend` |
| Password | una clave de Resend (puede ser la misma `RESEND_API_KEY`) |

Las invitaciones de **Panel → Usuarios** no dependen de esto: las manda el sitio con Resend.

## 4. Dominio propio (cuando lo compres)

1. Vercel → **Settings → Domains** → agrega `www.tu-dominio.com` y `tu-dominio.com`
   (el segundo redirige al primero). Vercel muestra los registros DNS que hay que crear
   donde compraste el dominio.
2. Pon `NEXT_PUBLIC_SITE_URL=https://www.tu-dominio.com` y vuelve a desplegar.
3. Actualiza la Site URL y las Redirect URLs de Supabase (paso 3).
4. **Resend → Domains**: agrega el dominio y crea los registros DNS que indica (SPF, DKIM).
   Cuando quede verificado, cambia `EMAIL_FROM`. Hasta entonces, Resend solo entrega
   al correo de la cuenta de Resend.
5. **Cloudflare Turnstile**: agrega el dominio a la lista de *Hostnames* del widget.
6. **Google Search Console**: agrega el dominio (por registro DNS, o con el método «Etiqueta HTML»
   poniendo su código en `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`) y envía `https://www.tu-dominio.com/sitemap.xml`.

## 5. Después de publicar

- Abre `/es`, `/en`, el catálogo y una ficha; envía una cotización de prueba y márcala
  como «Perdida» en el panel.
- En el panel → **Ajustes**, escribe los correos que reciben avisos y usa «Enviar correo de prueba».
- Revisa `https://…/robots.txt` y `https://…/sitemap.xml`.
