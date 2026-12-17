# Copias de seguridad

## Qué hace Supabase por su cuenta

- **Plan gratuito**: no hay copias descargables. Además, el proyecto se **pausa tras 7 días
  sin visitas**; se reactiva desde el panel de Supabase sin perder datos.
- **Plan Pro**: copia diaria automática (7 días) y opción de restaurar a un punto en el tiempo.

Por eso conviene una copia propia.

## Copia en tu computadora

Requisitos: Docker Desktop abierto y `.env.local` con las claves (incluida `SUPABASE_DB_PASSWORD`).

```bash
npm run respaldo
```

Crea `../Respaldos/PMSE-AAAA-MM-DD/` con:

- `esquema.sql`: tablas, funciones, reglas de seguridad y triggers.
- `roles.sql`: roles de la base.
- `datos.sql`: catálogo, carrusel, secciones, cotizaciones, ajustes y usuarios del panel.
- `fotos/`: las fotos subidas desde el panel.

Hazlo al menos **una vez al mes** y antes de cambios grandes. Contiene datos de clientes
y contraseñas cifradas: guárdala en un lugar privado (no en el repositorio ni en correos).

## Restaurar en un proyecto nuevo

1. Crea un proyecto en Supabase y enlázalo: `npx supabase link --project-ref NUEVO_REF`.
2. Restaura, en este orden, con la cadena de conexión del proyecto nuevo
   (Project Settings → Database → Connection string, modo *Session*):

   ```bash
   psql "CADENA" -f roles.sql
   psql "CADENA" -f esquema.sql
   psql "CADENA" -c "SET session_replication_role = replica" -f datos.sql
   ```

3. Sube las fotos al bucket `catalogo` con las mismas carpetas (Storage → catalogo → Upload).
4. Cambia `NEXT_PUBLIC_SUPABASE_URL` y las claves en `.env.local` y en Vercel, y vuelve a desplegar.

Si algo falla a medio camino, es más simple empezar de nuevo con un proyecto vacío
que corregir a mano.
