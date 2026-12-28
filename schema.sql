-- Multiservices Proximité Mafatihoul Bisri
-- À exécuter dans Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  description text default '',
  price integer not null check (price >= 0),
  old_price integer check (old_price is null or old_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  images text[] not null default '{}',
  featured boolean not null default false,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text,
  city text,
  payment_method text not null default 'cash',
  payment_status text not null default 'pending',
  status text not null default 'pending',
  items jsonb not null,
  subtotal integer not null check (subtotal >= 0),
  delivery_fee integer not null default 0 check (delivery_fee >= 0),
  total integer not null check (total >= 0),
  created_at timestamptz not null default now()
);

create index if not exists products_active_idx on public.products(active);
create index if not exists orders_created_at_idx on public.orders(created_at desc);

alter table public.products enable row level security;
alter table public.orders enable row level security;

-- Catalogue lisible publiquement; seuls les admins authentifiés peuvent modifier.
create policy "Public can read active products"
on public.products for select
to anon, authenticated
using (active = true);

create policy "Authenticated admins can manage products"
on public.products for all
to authenticated
using (true)
with check (true);

-- Les commandes ne sont volontairement pas ouvertes à la lecture publique.
-- Pour le checkout public, créer une Edge Function Supabase qui valide le panier,
-- calcule les prix côté serveur et insère la commande avec une clé serveur.
create policy "Authenticated admins can read orders"
on public.orders for select
to authenticated
using (true);

create policy "Authenticated admins can update orders"
on public.orders for update
to authenticated
using (true)
with check (true);

-- Recommandé : créer un rôle admin dédié et restreindre les policies ci-dessus
-- via une table profiles/role avant mise en production.
