-- PMSE · Dos perfiles en el panel: administrador y gerente.
-- admin: todo (usuarios y ajustes incluidos).
-- manager (gerente): catálogo, carrusel, secciones y cotizaciones.
-- role null = sin acceso (lo que recibe quien se registre por su cuenta).

alter table public.profiles drop constraint if exists profiles_role_check;
alter table public.profiles alter column role drop not null;
alter table public.profiles alter column role drop default;

update public.profiles set role = 'manager' where role in ('editor', 'sales');
update public.profiles set role = null where role = 'viewer';

alter table public.profiles
  add constraint profiles_role_check check (role is null or role in ('admin', 'manager'));

create or replace function public.is_staff()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(public.current_app_role() in ('admin', 'manager'), false);
$$;

create or replace function public.can_manage_quotes()
returns boolean
language sql stable security definer set search_path = public
as $$
  select coalesce(public.current_app_role() in ('admin', 'manager'), false);
$$;
