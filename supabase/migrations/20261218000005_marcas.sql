-- Sección "Marcas que representamos" en la página de inicio (el panel puede ocultarla).
insert into public.page_sections (key, is_visible, sort_order) values ('marcas', true, 5)
on conflict (key) do nothing;

update public.page_sections set sort_order = 6 where key = 'taller';
