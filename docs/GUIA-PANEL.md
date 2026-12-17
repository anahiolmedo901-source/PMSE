# Guía rápida del panel

Entra en `https://tu-sitio/admin` con tu correo y contraseña.
Arriba a la derecha cambias el idioma del panel (ES/EN).

## Quién puede hacer qué

| Rol | Catálogo, carrusel y secciones | Cotizaciones | Ajustes |
| --- | --- | --- | --- |
| Administrador | sí | sí | sí |
| Editor | sí | — | — |
| Ventas | — | sí | — |

Para dar acceso a alguien, quien tenga el proyecto en su computadora ejecuta
`npm run admin:acceso -- correo@empresa.com editor` y le pasa el enlace (vence en 1 hora).

## Productos

- **Productos → + Nuevo producto**: llena los datos generales y las pestañas
  *Contenido Español (ES)* y *English Content (EN)*. Si falta el inglés, el sitio en inglés
  muestra el texto en español; la lista marca esos productos con «Falta EN».
- **Estado**: *Publicado* se ve en el sitio; *Borrador* y *Archivado*, no.
  **Destacado en inicio** lo pone en la sección de destacados.
- Después de guardar aparece la sección **Fotos**: sube JPG, PNG, WebP o AVIF (hasta 10 MB).
  El botón **Principal** elige la foto que se ve primero.
- **Archivar producto** lo quita del sitio sin borrarlo.
- Los cambios se ven en el sitio al instante.

## Carrusel y secciones

- **Carrusel**: las diapositivas del inicio (**+ Nuevo slide**). Puedes ordenarlas, ocultarlas y cambiar su foto.
- **Secciones**: muestra u oculta los bloques del inicio (carrusel, confianza, líneas,
  destacados, taller).

## Cotizaciones

- Cada solicitud llega con un folio (`PMSE-2026-0001`) y, si los correos están activos,
  se avisa por correo a la lista de Ajustes.
- Ábrela para ver los equipos y los datos del cliente. Cambia el estado
  (**Nueva → En revisión → Cotizada → Ganada / Perdida**) y deja **Notas internas**: el cliente no las ve.
- El filtro de arriba muestra solo un estado.

## Ajustes (solo administrador)

- **Correos de aviso**: quién recibe las cotizaciones y los mensajes de contacto (uno por línea, hasta 10).
  Sin ninguno, las cotizaciones se guardan pero no llega aviso, y el formulario de contacto no funciona.
- **Servicios**: muestra si el envío de correos y el anti-spam están configurados.
- **Enviar correo de prueba**: confirma que los avisos llegan.

## Tu cuenta

En **Mi cuenta** cambias tu contraseña (mínimo 10 caracteres). Si la olvidas, usa
«¿Olvidaste tu contraseña?» en la pantalla de entrada.
