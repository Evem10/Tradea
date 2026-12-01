-- Tradea · Paso 4: chat privado en tiempo real
-- Pega todo en Supabase > SQL Editor > New query, y toca "Run".

-- 1. Conversaciones: entre dos personas (a y b) sobre una carta
create table public.chats (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users(id) on delete cascade,   -- quien empezó
  b uuid not null references auth.users(id) on delete cascade,   -- a quien le escribió
  card_id text not null,
  card_name text,
  card_img text,
  created_at timestamptz not null default now(),
  last_at timestamptz not null default now(),
  unique (a, b, card_id),
  check (a <> b)
);
alter table public.chats enable row level security;

-- Solo las dos personas de la conversación pueden verla
create policy "Ver mis conversaciones" on public.chats
  for select using (auth.uid() = a or auth.uid() = b);
create policy "Empezar una conversación" on public.chats
  for insert with check (auth.uid() = a);
create policy "Actualizar mis conversaciones" on public.chats
  for update using (auth.uid() = a or auth.uid() = b);

-- 2. Mensajes
create table public.messages (
  id bigint generated always as identity primary key,
  chat_id uuid not null references public.chats(id) on delete cascade,
  sender uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index on public.messages (chat_id, created_at);
alter table public.messages enable row level security;

-- Función de ayuda: ¿soy parte de esta conversación?
create function public.es_mi_chat(c uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.chats
                 where id = c and (a = auth.uid() or b = auth.uid()));
$$;

create policy "Leer mensajes de mis chats" on public.messages
  for select using (public.es_mi_chat(chat_id));
create policy "Escribir en mis chats" on public.messages
  for insert with check (sender = auth.uid() and public.es_mi_chat(chat_id));
-- Marcar como leído: solo los mensajes que me mandaron a mí
create policy "Marcar como leído" on public.messages
  for update using (sender <> auth.uid() and public.es_mi_chat(chat_id));

-- 3. Cada mensaje nuevo actualiza la hora de la conversación
create function public.tocar_chat() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.chats set last_at = now() where id = new.chat_id;
  return new;
end;
$$;
create trigger al_enviar_mensaje
  after insert on public.messages
  for each row execute procedure public.tocar_chat();

-- 4. Tiempo real: avisar a la app apenas llega un mensaje
alter publication supabase_realtime add table public.messages;
