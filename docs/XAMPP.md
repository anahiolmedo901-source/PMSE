# Probar la versión MySQL en tu computadora (XAMPP + phpMyAdmin)

Esta guía arma en tu computadora la misma versión que irá a Hostinger: base de datos MySQL (MariaDB) administrada con phpMyAdmin, fotos en una carpeta y el panel con su propio inicio de sesión. Sirve para revisar todo antes de subirlo.

La página oficial sigue siendo la de Vercel + Supabase mientras tanto: nada de esto la toca.

## Lo que necesitas

- XAMPP (ya lo tienes en `C:\xampp`).
- El proyecto en `C:\Users\volme\Downloads\PMSE\pmse-web` con `npm install` hecho.
- El archivo `.env.local` con las claves de Supabase (para sacar los datos y las fotos).

## 1. Evitar el choque con MySQL 8

En esta computadora ya hay un **MySQL 8** instalado como servicio de Windows (`MySQL80`) que usa el puerto 3306 y arranca solo. El MySQL de XAMPP usa el mismo puerto, así que al pulsar **Start** fallaría. La forma más simple es mover XAMPP al puerto **3307**:

1. Abre el **XAMPP Control Panel**.
2. En la fila de MySQL: **Config → my.ini**. Cambia las dos líneas `port=3306` por `port=3307` y guarda.
3. En la fila de Apache: **Config → phpMyAdmin (config.inc.php)**. Debajo de la línea `$cfg['Servers'][$i]['host'] = '127.0.0.1';` agrega:

   ```php
   $cfg['Servers'][$i]['port'] = '3307';
   ```

4. Pulsa **Start** en Apache y en MySQL. Los dos deben quedar en verde.

(La otra opción es detener el servicio `MySQL80` en *Servicios* de Windows, pero si lo usas para otra cosa es mejor cambiar el puerto.)

## 2. Sacar los datos actuales de Supabase

En la terminal, dentro de `pmse-web`:

```bash
npm run mysql:exportar
```

Crea `mysql/datos.sql` con el catálogo, el carrusel, las secciones, los ajustes, los usuarios y las cotizaciones. Ese archivo tiene datos de clientes: no se sube a GitHub (ya está excluido) y no se comparte.

## 3. Crear la base en phpMyAdmin

1. Abre <http://localhost/phpmyadmin>.
2. **Bases de datos** → nombre `pmse`, cotejamiento **`utf8mb4_unicode_ci`** → **Crear**.
3. Entra a `pmse` → pestaña **Importar** → elige `mysql/esquema.sql` → **Importar**. Debe decir «Importación ejecutada exitosamente».
4. Otra vez **Importar** → `mysql/datos.sql` → **Importar**.

Deben quedar 14 tablas (`products`, `users`, `quote_requests`, etc.). Siempre primero `esquema.sql` y después `datos.sql`.

Para empezar de cero: en phpMyAdmin borra la base `pmse` (**Operaciones → Eliminar la base de datos**) y repite este paso.

## 4. Copiar las fotos

```bash
npm run fotos:copiar
```

Copia las fotos de Supabase a la carpeta `uploads` del proyecto (unas 150, ~6 MB). Se puede repetir: salta las que ya están.

## 5. Configurar `.env.local`

Agrega estas líneas (XAMPP trae el usuario `root` sin contraseña):

```bash
DATABASE_URL=mysql://root@127.0.0.1:3307/pmse
```

Opcional, para probar los correos con un buzón real de Hostinger (cuando lo tengas):

```bash
SMTP_HOST=smtp.hostinger.com
SMTP_PORT=465
SMTP_USER=cotizaciones@tu-dominio.com
SMTP_PASS=la-contraseña-del-buzón
```

Sin `SMTP_HOST` se usa Resend si está su clave; si no hay ninguno, los correos no salen pero todo lo demás funciona.

**Importante:** mientras `DATABASE_URL` esté en `.env.local`, `npm run dev` y `npm run build` usan MySQL. Para volver a trabajar con Supabase, pon un `#` al inicio de esa línea.

## 6. Crear tu usuario del panel

```bash
npm run admin:crear -- tu-correo@empresa.com
```

Pide la contraseña dos veces (mínimo 10 caracteres) sin mostrarla. Si tu cuenta ya venía en los datos, solo le pone la contraseña.

## 7. Correr el sitio

```bash
npm run build
npm run start
```

Abre <http://localhost:3000> (sitio) y <http://localhost:3000/admin> (panel).

## 8. Qué revisar

- **Sitio:** inicio, catálogo y fichas en español e inglés; que todas las fotos carguen.
- **Cotización:** agrega equipos, envíala y revisa que aparezca en **Panel → Cotizaciones** con su folio. En phpMyAdmin se ve en la tabla `quote_requests`.
- **Panel:** entra con tu correo y contraseña; edita un producto y mira el cambio en el sitio; sube una foto (se guarda en `uploads`); cambia la imagen del carrusel; oculta y muestra una sección.
- **Usuarios:** da acceso a otra persona y abre el enlace en una ventana privada para ponerle contraseña.
- **Mi cuenta:** cambia tu contraseña.
- **Ajustes:** si configuraste SMTP, «Enviar correo de prueba».

Cualquier cambio que hagas aquí queda solo en tu computadora.

## Si algo falla

| Síntoma | Qué revisar |
| --- | --- |
| MySQL de XAMPP no arranca | El puerto 3306 está ocupado por `MySQL80`: haz el paso 1. |
| phpMyAdmin dice que no puede conectar | Falta la línea del puerto 3307 en `config.inc.php`, o MySQL no está en verde. |
| El sitio dice «Foto pendiente» en todo | Falta `npm run fotos:copiar`. |
| No puedo entrar al panel | Vuelve a correr `npm run admin:crear` con tu correo. Tras 10 intentos fallidos hay que esperar 15 minutos. |
| «Demasiados intentos» | Espera 15 minutos o reinicia `npm run start`. |
| Error al importar `datos.sql` | Importa antes `esquema.sql` en una base vacía. |
