-- Alex Pan · Esquema del panel de pedidos
-- Es idempotente.

create extension if not exists pgcrypto;

-- Tabla de pedidos
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  delivery_zone text,
  notes text,
  whatsapp_target_number text,
  total numeric(10, 2) not null default 0,
  status text not null default 'pendiente'
    check (status in ('pendiente', 'aceptado', 'en_proceso', 'hecho', 'entregado')),
  source text not null default 'landing_whatsapp',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Productos de cada pedido
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text,
  product_name text not null,
  tier_label text,
  unit_price numeric(10, 2) not null default 0,
  quantity integer not null check (quantity > 0),
  line_total numeric(10, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists order_items_order_id_idx on public.order_items(order_id);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);

-- Actualizar updated_at automáticamente
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row
execute function public.set_updated_at();

-- Identificar al administrador por su correo en el JWT
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'emmanuelltowers@gmail.com';
$$;

-- Seguridad a nivel de fila
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

grant usage on schema public to anon, authenticated;
revoke all on table public.orders from anon;
revoke all on table public.order_items from anon;
grant select, insert, update, delete on table public.orders to authenticated;
grant select, insert, update, delete on table public.order_items to authenticated;

drop policy if exists "admin_select_orders" on public.orders;
create policy "admin_select_orders" on public.orders
for select to authenticated
using (public.is_admin());

drop policy if exists "admin_update_orders" on public.orders;
create policy "admin_update_orders" on public.orders
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin_delete_orders" on public.orders;
create policy "admin_delete_orders" on public.orders
for delete to authenticated
using (public.is_admin());

drop policy if exists "admin_select_order_items" on public.order_items;
create policy "admin_select_order_items" on public.order_items
for select to authenticated
using (public.is_admin());

drop policy if exists "admin_update_order_items" on public.order_items;
create policy "admin_update_order_items" on public.order_items
for update to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "admin_delete_order_items" on public.order_items;
create policy "admin_delete_order_items" on public.order_items
for delete to authenticated
using (public.is_admin());

-- Crear pedido desde la landing (público). Inserta pedido + productos en una sola transacción.
-- El total se calcula en el servidor a partir de los productos.
create or replace function public.create_order(
  p_customer_name text,
  p_customer_phone text,
  p_items jsonb,
  p_delivery_zone text default null,
  p_notes text default null,
  p_whatsapp_target_number text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid := gen_random_uuid();
  v_total numeric(10, 2) := 0;
  v_item jsonb;
  v_customer_name text;
  v_customer_phone text;
  v_product_name text;
  v_quantity integer;
  v_unit_price numeric(10, 2);
  v_line_total numeric(10, 2);
begin
  v_customer_name := btrim(coalesce(p_customer_name, ''));
  v_customer_phone := btrim(coalesce(p_customer_phone, ''));

  if v_customer_name = '' then
    raise exception 'El nombre del cliente es obligatorio';
  end if;

  if v_customer_phone = '' then
    raise exception 'El teléfono del cliente es obligatorio';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido debe tener al menos un producto';
  end if;

  insert into public.orders (
    id, customer_name, customer_phone, delivery_zone, notes, whatsapp_target_number, total, status
  )
  values (
    v_order_id,
    v_customer_name,
    v_customer_phone,
    nullif(btrim(coalesce(p_delivery_zone, '')), ''),
    nullif(btrim(coalesce(p_notes, '')), ''),
    nullif(btrim(coalesce(p_whatsapp_target_number, '')), ''),
    0,
    'pendiente'
  );

  for v_item in select value from jsonb_array_elements(p_items) loop
    v_product_name := btrim(coalesce(v_item ->> 'productName', ''));
    v_quantity := coalesce((v_item ->> 'quantity')::integer, 0);
    v_unit_price := coalesce((v_item ->> 'unitPrice')::numeric, 0);

    if v_product_name = '' then
      raise exception 'Producto sin nombre';
    end if;
    if v_quantity <= 0 then
      raise exception 'Cantidad inválida';
    end if;
    if v_unit_price < 0 then
      raise exception 'Precio inválido';
    end if;

    v_line_total := round(v_unit_price * v_quantity, 2);

    insert into public.order_items (
      order_id, product_id, product_name, tier_label, unit_price, quantity, line_total
    )
    values (
      v_order_id,
      nullif(btrim(coalesce(v_item ->> 'productId', '')), ''),
      v_product_name,
      nullif(btrim(coalesce(v_item ->> 'tierLabel', '')), ''),
      v_unit_price,
      v_quantity,
      v_line_total
    );

    v_total := v_total + v_line_total;
  end loop;

  update public.orders set total = v_total where id = v_order_id;

  return v_order_id;
end;
$$;

revoke all on function public.create_order(text, text, jsonb, text, text, text) from public;
grant execute on function public.create_order(text, text, jsonb, text, text, text) to anon, authenticated;

-- Recargar la caché de PostgREST para que las tablas y funciones queden disponibles de inmediato
notify pgrst, 'reload schema';
