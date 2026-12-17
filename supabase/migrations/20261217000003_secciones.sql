-- Secciones de la página de inicio que el panel puede mostrar u ocultar.
-- El sitio solo pinta una sección si su fila existe y está visible.

insert into public.page_sections (key, is_visible, sort_order) values
  ('hero', true, 1),
  ('confianza', true, 2),
  ('lineas', true, 3),
  ('destacados', true, 4),
  ('taller', true, 5)
on conflict (key) do nothing;
