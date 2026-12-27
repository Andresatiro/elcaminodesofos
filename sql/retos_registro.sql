-- Registro de los retos del juego 3D «El camino del SOFOS».
-- Ejecútalo UNA sola vez en Supabase: Dashboard → SQL Editor → New query → pegar → Run.
-- Los estudiantes (clave pública) solo pueden INSERTAR filas con un código válido; solo el docente (sesión iniciada) puede LEER.

create table if not exists public.retos_registro (
  id        bigint generated always as identity primary key,
  codigo    text        not null,
  reto      text        not null,                 -- id del reto, o «bitacora» para el resumen
  tipo      text        not null default 'completado' check (tipo in ('completado', 'resumen')),
  nivel     int,
  ayudas    int,
  errores   int,
  semillas  int,
  datos     jsonb,
  creado    timestamptz not null default now()
);

create index if not exists retos_registro_codigo_idx on public.retos_registro (codigo, creado);

alter table public.retos_registro enable row level security;

drop policy if exists "estudiantes registran retos" on public.retos_registro;
create policy "estudiantes registran retos" on public.retos_registro
  for insert to anon, authenticated
  with check (public.codigo_valido(codigo));

drop policy if exists "docente lee retos" on public.retos_registro;
create policy "docente lee retos" on public.retos_registro
  for select to authenticated
  using (true);

grant insert on public.retos_registro to anon, authenticated;
grant select on public.retos_registro to authenticated;
