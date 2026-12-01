-- Tradea · Paso 2: perfiles de usuario
-- Pega todo esto en Supabase > SQL Editor > New query, y toca "Run".

-- 1. Tabla de perfiles (como una clase "Perfil" en C#)
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Seguridad: activar reglas de acceso (RLS)
alter table public.profiles enable row level security;

-- Cualquiera puede ver los nombres (para mostrar quién vende)
create policy "Perfiles visibles para todos"
  on public.profiles for select
  using (true);

-- Cada usuario solo puede editar su propio perfil
create policy "Cada quien edita su perfil"
  on public.profiles for update
  using (auth.uid() = id);

-- 3. Al registrarse alguien, crearle su perfil automáticamente
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', ''));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
