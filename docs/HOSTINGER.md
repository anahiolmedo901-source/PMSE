# Publicar PMSE en Hostinger

Guía para subir la versión MySQL del sitio (rama `main`) a un plan de Hostinger con Node.js (Business o superior). Antes, conviene haberla probado en tu computadora con [XAMPP.md](XAMPP.md).

Plan de cambio, sin dejar el sitio caído:

1. **Prueba:** se publica en Hostinger con la dirección temporal que da Hostinger. El dominio sigue en Vercel y Supabase sigue siendo el sitio real.
2. **Cambio de dominio:** cuando todo esté bien en la dirección temporal, el dominio pasa a Hostinger. Vercel y Supabase se quedan encendidos 1 a 2 semanas como respaldo.
3. **Cierre:** último `npm run respaldo`, se apaga Vercel, se pausa Supabase y la versión MySQL pasa a ser la principal en GitHub.

## Lo que necesitas

- El plan de Hostinger contratado y acceso a hPanel.
- Acceso de Hostinger a la cuenta de GitHub donde está el repositorio.
- En tu computadora: el proyecto con `.env.local` (las claves de Supabase siguen haciendo falta para exportar los datos y las fotos).
- Un buzón de correo del dominio para los avisos, por ejemplo `cotizaciones@tu-dominio.com`.

## 1. Crear la base de datos

En hPanel → **Bases de datos** → **Administración**:

1. Crea una base nueva con su usuario y una contraseña segura. Hostinger les pone un prefijo: algo como `u123456789_pmse` y `u123456789_pmse`.
2. Guarda la contraseña en tu gestor de contraseñas; no la pegues en chats ni la mandes por correo.

Desde la app, la base se usa con esta dirección (es el mismo servidor, por eso es `127.0.0.1`):

```
mysql://USUARIO:CONTRASEÑA@127.0.0.1:3306/BASE
```

Usa `127.0.0.1` y no `localhost`: con `localhost` Node se conecta por IPv6 (`::1`) y la base lo rechaza con «Access denied … @'::1'». Si la contraseña tiene símbolos como `@ : / # ?`, cámbiala por una sin ellos o escríbelos codificados (`@` → `%40`).

## 2. Importar los datos

En tu computadora, dentro de `pmse-web`:

```bash
npm run mysql:exportar
```

Crea `mysql/datos.sql` con lo que hay hoy en Supabase. Hazlo justo antes de importar, para llevarte las cotizaciones más recientes. Ese archivo tiene datos de clientes: no se sube a GitHub y no se comparte.

En hPanel → **Bases de datos** → **phpMyAdmin** → entra a la base:

1. Pestaña **Importar** → elige `mysql/esquema.sql` → **Importar**.
2. Otra vez **Importar** → elige `mysql/datos.sql` → **Importar**.
3. A la izquierda deben aparecer 14 tablas. Abre `products`: deben estar los equipos, con los acentos bien.

Si phpMyAdmin dice que el archivo es muy grande, comprímelo en `.zip` y súbelo así.

## 3. Crear la app en Hostinger

En hPanel → **Sitios web** → **Agregar sitio web** → **Node.js Web App** → importar desde **GitHub**. Tiene que ser «Node.js Web App»: el despliegue Git de un sitio normal (PHP) solo copia los archivos a `public_html` y no tiene variables de entorno.

| Ajuste | Valor |
| --- | --- |
| Repositorio | `anahiolmedo901-source/PMSE` |
| Rama | `main` |
| Tipo de app / framework | Next.js |
| Versión de Node | 22 (el proyecto la pide en `package.json`) |
| Script de compilación | `build` |
| Carpeta de salida | `.next` |
| Archivo de entrada | (se ignora en Next.js) |

Al principio usa la dirección temporal que ofrece Hostinger, sin conectar el dominio.

No hace falta cambiar nada en el código para Hostinger: compila Next.js en modo «standalone» por su cuenta, y el script `build` ya copia los estilos e imágenes que ese modo necesita (`scripts/standalone-copiar.mjs`). La compilación lee la base para generar las páginas de los equipos, así que la base tiene que estar importada antes del primer despliegue.

## 4. Variables de entorno

En el panel del sitio → **Variables de entorno**. Ponlas **antes** del primer despliegue: `NEXT_PUBLIC_SITE_URL` se usa al compilar. Cada vez que guardes cambios, Hostinger vuelve a publicar solo.

| Variable | Valor |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | La dirección temporal de Hostinger (con `https://`, sin `/` al final). Al cambiar el dominio, pon el dominio. |
| `DATABASE_URL` | `mysql://USUARIO:CONTRASEÑA@127.0.0.1:3306/BASE` (paso 1). |
| `UPLOADS_DIR` | Carpeta de las fotos **fuera** de la app, por ejemplo `/home/u123456789/pmse-fotos` (paso 5). |
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | El buzón, por ejemplo `cotizaciones@tu-dominio.com`. |
| `SMTP_PASS` | La contraseña de ese buzón. |
| `EMAIL_FROM` | `PMSE <cotizaciones@tu-dominio.com>` (el mismo buzón o un alias suyo). Las respuestas de los clientes llegan a ese buzón. |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` y `TURNSTILE_SECRET_KEY` | Las mismas de Vercel. En Cloudflare, agrega la dirección temporal y luego el dominio a los Hostnames del widget. |
| `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` | Opcional, la misma de Vercel. |

**No** pongas las variables de Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`…) ni `RESEND_API_KEY`: con `DATABASE_URL` el sitio usa solo MySQL, y con `SMTP_HOST` manda los correos por SMTP. Ninguna clave secreta lleva el prefijo `NEXT_PUBLIC_`.

Si el buzón del dominio todavía no existe, créalo en hPanel → **Correos**. Mientras el dominio siga en Vercel, los correos pueden fallar: el sitio igual guarda las cotizaciones y se ven en el panel.

## 5. Subir las fotos

**Importante:** en cada despliegue Hostinger reemplaza la carpeta de la app (`domains/<dominio>/hbuilds/`) y `public_html`. Si las fotos quedan ahí dentro, se pierden en la siguiente publicación. Por eso `UPLOADS_DIR` tiene que apuntar a otra carpeta, por ejemplo `/home/u123456789/pmse-fotos` (la ruta completa de tu cuenta aparece en el **Administrador de archivos** o con `pwd` por SSH).

Antes de subirlas, pregúntale al soporte de Hostinger: «¿Mi app Node.js puede escribir en `/home/<usuario>/pmse-fotos` y esa carpeta se conserva entre despliegues?». Su documentación no lo aclara.

En tu computadora:

```bash
npm run fotos:copiar
```

Deja todas las fotos en `uploads/` (si ya lo hiciste para XAMPP, solo baja las nuevas). Luego, en hPanel → **Administrador de archivos**: crea la carpeta `pmse-fotos` en tu carpeta personal, comprime el **contenido** de `uploads/` en un `.zip` (que adentro queden las carpetas `productos`, `carrusel`, `sitio`…), súbelo ahí y descomprímelo.

## 6. Crear tu usuario del panel

Las contraseñas del panel de Supabase no se pueden traer: cada persona pone una nueva.

La base de Hostinger solo acepta conexiones del propio servidor. Para crear tu usuario desde tu computadora:

1. hPanel → **Bases de datos** → **MySQL remoto** → agrega tu IP (y elige la base).
2. Crea en `pmse-web` un archivo `.env.hostinger` (no se sube a GitHub) con una sola línea. El servidor es el que muestra hPanel en esa misma pantalla, no `127.0.0.1`:

   ```
   DATABASE_URL=mysql://USUARIO:CONTRASEÑA@SERVIDOR-QUE-MUESTRA-HPANEL:3306/BASE
   ```

3. En la terminal:

   ```bash
   node --env-file=.env.hostinger --experimental-strip-types --no-warnings scripts/admin-crear.ts tu-correo@ejemplo.com
   ```

   Te pide la contraseña dos veces (mínimo 10 caracteres) sin mostrarla.

4. Quita tu IP de **MySQL remoto** y borra `.env.hostinger`.

A las demás personas las invitas desde el panel (**Usuarios**); el enlace dura 3 días.

## 7. Revisar en la dirección temporal

Revisión automática (usa un archivo con las mismas variables que pusiste en Hostinger, por ejemplo `.env.produccion`, que tampoco se sube a GitHub):

```bash
npm run lanzamiento:verificar -- .env.produccion --en-linea
```

Revisa la dirección del sitio, que el SMTP acepte el buzón, que `UPLOADS_DIR` esté fuera de la app y, con `--en-linea`, que el sitio publicado responda, que las fotos salgan de la carpeta del servidor, el sitemap, el canonical y que el panel no se indexe. Desde tu computadora la base puede salir como «no se pudo conectar»: es normal si no tienes **MySQL remoto** activo.

A mano:

- [ ] Inicio, catálogo y fichas en español e inglés, con fotos.
- [ ] El catálogo en PDF se descarga.
- [ ] Una cotización de prueba llega al correo y aparece en el panel.
- [ ] Entrar al panel, editar un equipo y ver el cambio en el sitio.
- [ ] Subir una foto a un equipo y otra al carrusel; volver a publicar desde hPanel y comprobar que siguen ahí.
- [ ] «¿Olvidaste tu contraseña?» manda el correo.
- [ ] Desde el celular, el sitio y el panel se ven bien.

## 8. Cambiar el dominio

Cuando todo lo anterior esté bien:

1. Trae las cotizaciones y cambios de estos días: `npm run mysql:exportar`; en phpMyAdmin selecciona todas las tablas de la base → **Eliminar**; importa otra vez `esquema.sql` y luego el nuevo `datos.sql`; repite el paso 6 para tu usuario (y vuelve a invitar a los demás). Copia también las fotos nuevas con `npm run fotos:copiar`. Por eso, mientras dure la prueba, los cambios del catálogo se siguen haciendo en el panel de Vercel: lo que se cambie en el de Hostinger antes de este paso se pierde.
2. En hPanel conecta el dominio al sitio y cambia los registros DNS donde está registrado (Hostinger te dice cuáles). Quita el dominio del proyecto en Vercel.
3. Cambia `NEXT_PUBLIC_SITE_URL` al dominio (`https://www.tu-dominio.com`). Hostinger vuelve a publicar.
4. Agrega el dominio en Cloudflare Turnstile (Hostnames) y revisa en Google Search Console que el sitemap siga bien.
5. Corre otra vez `npm run lanzamiento:verificar -- .env.produccion --en-linea`.

Vercel se queda 1 a 2 semanas en su dirección `.vercel.app` como respaldo. Durante ese tiempo los cambios del catálogo se hacen **solo** en el panel de Hostinger.

## 9. Copias de seguridad

- hPanel → **Respaldos**: Hostinger guarda copias de los archivos y las bases.
- Cada cierto tiempo, en phpMyAdmin → **Exportar** → SQL, y guarda el archivo fuera del servidor.
- La carpeta de fotos (`pmse-fotos`) se descarga comprimida desde el Administrador de archivos.

## 10. Actualizaciones con cambios en la base

Algunas versiones traen un archivo en `mysql/migraciones/`. Antes de **Redistribuir**:

1. Entra a phpMyAdmin y selecciona la base del sitio.
2. Ve a **Importar** y sube cada archivo nuevo, en orden de fecha. Cada uno se importa una sola vez.
3. Después, redistribuye la app.

Una base nueva creada con `mysql/esquema.sql` ya incluye todo; ahí no hace falta importarlos.

## Si algo falla

Los registros están en el panel del sitio: **Despliegues** (la compilación) y **Registros de ejecución** (la app ya publicada).

| Problema | Qué revisar |
| --- | --- |
| La compilación falla con `ECONNREFUSED` o «Access denied» | `DATABASE_URL`: usuario, contraseña, nombre de la base, `127.0.0.1` y puerto `3306`. La base tiene que estar importada antes de publicar. |
| La compilación falla con «Failed to collect page data» | Lo mismo: la compilación no pudo leer la base. |
| La compilación falla con «Node.js worker processes could not connect to Turbopack» (`ECONNREFUSED 127.0.0.1`) | Ya resuelto en `next.config.ts` con `turbopackPluginRuntimeStrategy: "workerThreads"`; si vuelve a salir, revisa que ese ajuste siga ahí. |
| El sitio no abre o da error 503 | Registros de ejecución. Casi siempre falta una variable o tiene un error. |
| Faltan fotos | Que estén en `UPLOADS_DIR` con sus carpetas (`productos/…`, `sitio/…`), no dentro de otra carpeta `uploads`. |
| Las fotos subidas desaparecen al volver a publicar | `UPLOADS_DIR` está dentro de la app. Muévela fuera de `hbuilds/` y `public_html`. |
| No llegan los correos | `SMTP_USER` y `SMTP_PASS` del buzón; `EMAIL_FROM` debe ser ese buzón o un alias suyo. Ajustes del panel → «Probar envío». |
| Los enlaces de los correos apuntan a otra dirección | `NEXT_PUBLIC_SITE_URL`. Después de cambiarla, Hostinger vuelve a publicar solo. |
| «Demasiados intentos» al entrar al panel | Espera 15 minutos. |

La app se apaga sola cuando nadie la visita y se enciende con la siguiente visita; la primera carga después de un rato puede tardar unos segundos.

Documentación de Hostinger: [crear la app](https://docs.hostinger.com/node.js/creating-an-app), [variables de entorno](https://docs.hostinger.com/node.js/environment-variables), [carpetas](https://docs.hostinger.com/node.js/file-structure), [despliegues](https://docs.hostinger.com/node.js/deployments), [Next.js](https://docs.hostinger.com/node.js/overview-1/next), [bases de datos](https://docs.hostinger.com/websites/databases).
