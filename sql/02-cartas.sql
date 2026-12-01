-- Tradea · Paso 3: cartas, lista "La quiero" y fotos
-- Pega todo en Supabase > SQL Editor > New query, y toca "Run".

-- 1. Cartas de cada usuario (inventario y publicaciones)
create table public.items (
  id uuid primary key default gen_random_uuid(),
  owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id text not null,          -- id del catálogo, ej. 'sv03-223'
  card_name text not null,
  card_set text,
  card_num text,
  card_img text,
  card_ref numeric,               -- precio de mercado al publicarla
  cond text not null check (cond in ('NM','LP','MP','HP','DMG')),
  status text not null default 'coleccion'
    check (status in ('coleccion','venta','cambio','ambos','reservada')),
  price numeric check (price is null or price > 0),
  photos text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.items enable row level security;

-- Ves tus cartas siempre, y las de otros solo si están publicadas
create policy "Ver cartas propias o publicadas" on public.items
  for select using (owner = auth.uid() or status <> 'coleccion');
create policy "Agregar cartas propias" on public.items
  for insert with check (owner = auth.uid());
create policy "Editar cartas propias" on public.items
  for update using (owner = auth.uid()) with check (owner = auth.uid());
create policy "Borrar cartas propias" on public.items
  for delete using (owner = auth.uid());

-- 2. Lista "La quiero" (visible para todos, para encontrar coincidencias)
create table public.wishlist (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  card_id text not null,
  card_name text not null,
  card_set text,
  card_num text,
  card_img text,
  created_at timestamptz not null default now(),
  primary key (user_id, card_id)
);
alter table public.wishlist enable row level security;
create policy "Ver listas" on public.wishlist
  for select to authenticated using (true);
create policy "Agregar a mi lista" on public.wishlist
  for insert with check (user_id = auth.uid());
create policy "Quitar de mi lista" on public.wishlist
  for delete using (user_id = auth.uid());

-- 3. Fotos: carpeta pública "fotos"; cada usuario sube solo a su carpeta
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);
create policy "Subir mis fotos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Borrar mis fotos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'fotos' and (storage.foldername(name))[1] = auth.uid()::text);
