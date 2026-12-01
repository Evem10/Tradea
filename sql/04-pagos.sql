-- Tradea · Paso 5: compras reales con pago por Yappy
-- Pega todo en Supabase > SQL Editor > New query, y toca "Run".
--
-- Cómo funciona:
--  1. El comprador paga por Yappy a la cuenta de Tradea y escribe la referencia.
--  2. Tú (administrador) revisas tu Yappy y confirmas el pago en la app.
--  3. El vendedor entrega la carta (en tienda o en persona) y se confirma con un código.
--  4. Tú le pagas al vendedor por Yappy (precio menos 6 %) y lo marcas como pagado.

-- 1. Administradores (solo se agregan desde aquí, nunca desde la app)
create table public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;
create policy "Saber si soy admin" on public.admins
  for select using (user_id = auth.uid());

create function public.es_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- Tu cuenta (Hector Marin) queda como administrador
insert into public.admins (user_id) values ('befd4053-392d-4cc8-80b2-6b866ee4334e');

-- 2. Ajustes: el Yappy de Tradea donde pagan los compradores (lo cambias desde la app)
create table public.ajustes (
  id int primary key default 1 check (id = 1),
  yappy text not null default '',
  yappy_nombre text not null default 'Tradea'
);
insert into public.ajustes default values;
alter table public.ajustes enable row level security;
create policy "Ver ajustes" on public.ajustes
  for select to authenticated using (true);
create policy "Admin cambia ajustes" on public.ajustes
  for update using (public.es_admin());

-- 3. Número de Yappy de cada vendedor para pagarle (solo lo ve él y el admin)
create table public.cobros (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  yappy text not null check (char_length(yappy) between 7 and 20),
  updated_at timestamptz not null default now()
);
alter table public.cobros enable row level security;
create policy "Ver mi Yappy" on public.cobros
  for select using (user_id = auth.uid() or public.es_admin());
create policy "Guardar mi Yappy" on public.cobros
  for insert with check (user_id = auth.uid());
create policy "Cambiar mi Yappy" on public.cobros
  for update using (user_id = auth.uid());

-- 4. Las cartas ahora pueden quedar como "vendida"
alter table public.items drop constraint items_status_check;
alter table public.items add constraint items_status_check
  check (status in ('coleccion','venta','cambio','ambos','reservada','vendida'));

-- 5. Órdenes de compra
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  item_id uuid references public.items(id) on delete set null,
  item_status text,                    -- cómo estaba la carta antes (para devolverla si se cancela)
  buyer uuid not null references auth.users(id) on delete cascade,
  seller uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  card_name text not null,
  card_img text,
  cond text not null,
  photos text[] not null default '{}',
  price numeric not null check (price > 0),
  fee numeric not null,
  mode text not null check (mode in ('tienda','persona')),
  point text,
  status text not null default 'por_confirmar'
    check (status in ('por_confirmar','pagado','en_tienda','completado','cancelado')),
  yappy_ref text not null,
  yappy_nombre text not null,
  paid_out boolean not null default false,
  nota text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.orders (buyer);
create index on public.orders (seller);
alter table public.orders enable row level security;
-- Solo el comprador, el vendedor y el admin ven una orden. Nadie la cambia directo:
-- todo pasa por las funciones de abajo, que revisan quién eres y en qué paso va.
create policy "Ver mis órdenes" on public.orders
  for select using (buyer = auth.uid() or seller = auth.uid() or public.es_admin());

-- Código de entrega: solo lo ve el comprador
create table public.order_codes (
  order_id uuid primary key references public.orders(id) on delete cascade,
  code text not null
);
alter table public.order_codes enable row level security;
create policy "El comprador ve su código" on public.order_codes
  for select using (exists (select 1 from public.orders o where o.id = order_id and o.buyer = auth.uid()));

-- 6. Funciones (cada una es como un método con sus validaciones)

-- El comprador crea la orden después de pagar por Yappy
create function public.crear_orden(p_item uuid, p_mode text, p_point text, p_ref text, p_nombre text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare it public.items; oid uuid;
begin
  if auth.uid() is null then raise exception 'Tienes que iniciar sesión'; end if;
  select * into it from public.items where id = p_item for update;
  if not found then raise exception 'Esa carta ya no existe'; end if;
  if it.owner = auth.uid() then raise exception 'No puedes comprar tu propia carta'; end if;
  if it.status not in ('venta','ambos') or it.price is null then raise exception 'Esa carta ya no está a la venta'; end if;
  if p_mode not in ('tienda','persona') then raise exception 'Forma de entrega no válida'; end if;
  if char_length(coalesce(trim(p_ref),'')) < 4 then raise exception 'Escribe la referencia de Yappy'; end if;
  if char_length(coalesce(trim(p_nombre),'')) < 2 then raise exception 'Escribe el nombre de tu cuenta Yappy'; end if;
  insert into public.orders (item_id, item_status, buyer, seller, card_id, card_name, card_img, cond, photos,
                             price, fee, mode, point, yappy_ref, yappy_nombre)
  values (it.id, it.status, auth.uid(), it.owner, it.card_id, it.card_name, it.card_img, it.cond, it.photos,
          it.price, round(it.price * 0.06, 2), p_mode, case when p_mode = 'tienda' then p_point end,
          left(trim(p_ref), 40), left(trim(p_nombre), 60))
  returning id into oid;
  insert into public.order_codes (order_id, code) values (oid, lpad(floor(random() * 10000)::text, 4, '0'));
  update public.items set status = 'reservada' where id = it.id;
  return oid;
end; $$;

-- Cancelar: el comprador mientras no se confirme el pago; el admin cuando sea (antes de completarse)
create function public.cancelar_orden(p_order uuid, p_nota text default null)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'Orden no encontrada'; end if;
  if not (public.es_admin() and o.status not in ('completado','cancelado'))
     and not (o.buyer = auth.uid() and o.status = 'por_confirmar') then
    raise exception 'No puedes cancelar esta orden';
  end if;
  update public.orders set status = 'cancelado', nota = left(p_nota, 200), updated_at = now() where id = p_order;
  update public.items set status = coalesce(o.item_status, 'venta') where id = o.item_id and status = 'reservada';
end; $$;

-- El admin confirma que el dinero llegó a su Yappy
create function public.confirmar_pago(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo el administrador'; end if;
  update public.orders set status = 'pagado', updated_at = now() where id = p_order and status = 'por_confirmar';
  if not found then raise exception 'Esa orden no está esperando pago'; end if;
end; $$;

-- El vendedor avisa que dejó la carta en la tienda
create function public.dejar_en_tienda(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'en_tienda', updated_at = now()
  where id = p_order and status = 'pagado' and mode = 'tienda' and (seller = auth.uid() or public.es_admin());
  if not found then raise exception 'No se pudo actualizar la orden'; end if;
end; $$;

-- Cerrar la venta: la carta pasa a ser del comprador
create function public.completar(o public.orders)
returns void language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'completado', updated_at = now() where id = o.id;
  update public.items set status = 'vendida' where id = o.item_id;
  insert into public.items (owner, card_id, card_name, card_img, cond, status, photos)
  values (o.buyer, o.card_id, o.card_name, o.card_img, o.cond, 'coleccion', o.photos);
end; $$;
revoke execute on function public.completar(public.orders) from public, anon, authenticated;

-- El vendedor (en persona) o el admin/tienda escribe el código que le da el comprador
create function public.confirmar_entrega(p_order uuid, p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders; c text;
begin
  select * into o from public.orders where id = p_order for update;
  if not found or o.status not in ('pagado','en_tienda') then raise exception 'Esta orden no está lista para entregar'; end if;
  if not (o.seller = auth.uid() or public.es_admin()) then raise exception 'No puedes confirmar esta entrega'; end if;
  select code into c from public.order_codes where order_id = p_order;
  if c is distinct from trim(p_code) then raise exception 'Ese código no coincide'; end if;
  perform public.completar(o);
end; $$;

-- El comprador confirma que ya tiene la carta (por si no usaron el código)
create function public.confirmar_recibido(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare o public.orders;
begin
  select * into o from public.orders where id = p_order for update;
  if not found or o.buyer <> auth.uid() or o.status not in ('pagado','en_tienda') then
    raise exception 'No se pudo confirmar';
  end if;
  perform public.completar(o);
end; $$;

-- El admin marca que ya le pagó al vendedor
create function public.marcar_pagado_vendedor(p_order uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.es_admin() then raise exception 'Solo el administrador'; end if;
  update public.orders set paid_out = true, updated_at = now() where id = p_order and status = 'completado';
  if not found then raise exception 'Esa orden todavía no está completada'; end if;
end; $$;

-- 7. Tiempo real: avisar a comprador y vendedor cuando cambia su orden
alter publication supabase_realtime add table public.orders;
