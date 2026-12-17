-- PMSE · Seguridad (RLS)
-- RLS es el portero de la bodega: aunque alguien adivine /admin o use la clave
-- pública, la base de datos solo le entrega lo que su rol permite.
--
-- Visitantes (anon): leen solo lo publicado/activo. No escriben nada.
-- Las cotizaciones y mensajes entran por una ruta del servidor que valida con Zod
-- y escribe con la service role key (que nunca llega al navegador).

alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.hero_slides enable row level security;
alter table public.services enable row level security;
alter table public.page_sections enable row level security;
alter table public.quote_requests enable row level security;
alter table public.quote_items enable row level security;
alter table public.media enable row level security;
alter table public.audit_log enable row level security;

-- Perfiles: cada quien ve el suyo; solo admin ve y cambia todos (incluido el rol).
create policy perfil_propio_lee on public.profiles
  for select to authenticated using (id = auth.uid() or public.is_admin());
create policy admin_gestiona_perfiles on public.profiles
  for update to authenticated using (public.is_admin()) with check (public.is_admin());
create policy admin_borra_perfiles on public.profiles
  for delete to authenticated using (public.is_admin());

-- Configuración global: lectura pública, solo admin edita.
create policy publico_lee_config on public.site_settings
  for select to anon, authenticated using (true);
create policy admin_edita_config on public.site_settings
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- Categorías.
create policy publico_lee_categorias on public.categories
  for select to anon, authenticated using (is_active or public.is_staff());
create policy staff_gestiona_categorias on public.categories
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Productos: el público solo ve los publicados y no borrados.
create policy publico_lee_productos on public.products
  for select to anon, authenticated
  using ((status = 'published' and deleted_at is null) or public.is_staff());
create policy staff_gestiona_productos on public.products
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Imágenes de producto: visibles si su producto lo es.
create policy publico_lee_imagenes on public.product_images
  for select to anon, authenticated
  using (
    public.is_staff() or exists (
      select 1 from public.products p
      where p.id = product_id and p.status = 'published' and p.deleted_at is null
    )
  );
create policy staff_gestiona_imagenes on public.product_images
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Carrusel: activos y dentro de sus fechas.
create policy publico_lee_slides on public.hero_slides
  for select to anon, authenticated
  using (
    public.is_staff() or (
      is_active
      and (starts_at is null or starts_at <= now())
      and (ends_at is null or ends_at > now())
    )
  );
create policy staff_gestiona_slides on public.hero_slides
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Servicios.
create policy publico_lee_servicios on public.services
  for select to anon, authenticated using (is_active or public.is_staff());
create policy staff_gestiona_servicios on public.services
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Secciones.
create policy publico_lee_secciones on public.page_sections
  for select to anon, authenticated using (is_visible or public.is_staff());
create policy staff_gestiona_secciones on public.page_sections
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Cotizaciones: solo admin y ventas. Sin política de insert para anon:
-- entran únicamente por la ruta del servidor.
create policy ventas_lee_cotizaciones on public.quote_requests
  for select to authenticated using (public.can_manage_quotes());
create policy ventas_actualiza_cotizaciones on public.quote_requests
  for update to authenticated using (public.can_manage_quotes()) with check (public.can_manage_quotes());
create policy admin_borra_cotizaciones on public.quote_requests
  for delete to authenticated using (public.is_admin());

create policy ventas_lee_partidas on public.quote_items
  for select to authenticated using (public.can_manage_quotes());

-- Medios: solo staff.
create policy staff_gestiona_medios on public.media
  for all to authenticated using (public.is_staff()) with check (public.is_staff());

-- Historial: solo admin lo lee; lo escriben los triggers.
create policy admin_lee_historial on public.audit_log
  for select to authenticated using (public.is_admin());

-- Las funciones de rol no se exponen como API pública más de lo necesario.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.log_change() from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- Storage: fotos y fichas técnicas
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'catalogo', 'catalogo', true, 10485760,
  array['image/webp', 'image/avif', 'image/jpeg', 'image/png', 'application/pdf']
)
on conflict (id) do nothing;

create policy publico_lee_catalogo on storage.objects
  for select to anon, authenticated using (bucket_id = 'catalogo');
create policy staff_sube_catalogo on storage.objects
  for insert to authenticated with check (bucket_id = 'catalogo' and public.is_staff());
create policy staff_actualiza_catalogo on storage.objects
  for update to authenticated using (bucket_id = 'catalogo' and public.is_staff());
create policy staff_borra_catalogo on storage.objects
  for delete to authenticated using (bucket_id = 'catalogo' and public.is_staff());
