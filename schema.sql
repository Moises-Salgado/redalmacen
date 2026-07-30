-- =============================================================================
-- RedAlmacén — Schema Supabase (Fase 2)
-- Red social operativa + B2B hiperlocal para comerciantes de Chile
-- =============================================================================
-- Aplicar en: Supabase Dashboard → SQL Editor → New query → Run
-- Requiere: Auth habilitado. PostGIS se crea abajo.
-- =============================================================================

create extension if not exists postgis with schema extensions;
create extension if not exists pg_trgm with schema extensions;

-- -----------------------------------------------------------------------------
-- Enums
-- -----------------------------------------------------------------------------

create type public.merchant_category as enum (
  'almacen',
  'minimarket',
  'botilleria',
  'carniceria',
  'otro'
);

create type public.verification_status as enum (
  'pending',
  'verified',
  'rejected'
);

create type public.alert_type as enum (
  'delito_en_curso',
  'intento_estafa',
  'billete_falso',
  'sospechoso',
  'sos'
);

create type public.group_purchase_status as enum (
  'open',
  'locked',
  'fulfilled',
  'cancelled'
);

create type public.marketplace_kind as enum (
  'machinery',
  'stock_liquidation',
  'service'
);

create type public.marketplace_status as enum (
  'active',
  'reserved',
  'sold',
  'archived'
);

-- -----------------------------------------------------------------------------
-- Helpers: updated_at
-- -----------------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Auth helper: merchant_id del usuario actual (si tiene comercio)
create or replace function public.current_merchant_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select id
  from public.merchants
  where user_id = auth.uid()
  limit 1;
$$;

create or replace function public.is_verified_merchant()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.merchants
    where user_id = auth.uid()
      and verification_status = 'verified'
  );
$$;

-- -----------------------------------------------------------------------------
-- profiles (espejo liviano de auth.users — nombre visible en la red)
-- -----------------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email)
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- -----------------------------------------------------------------------------
-- merchants (comercio empresarial + verificación e-RUT / patente)
-- -----------------------------------------------------------------------------

create table public.merchants (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  business_name text not null,
  category public.merchant_category not null default 'almacen',
  description text,
  region text not null,
  comuna text not null,
  address_line text,
  -- Coordenadas WGS84 (Chile continental típico ~ -66 a -75 lon, -17 a -56 lat)
  latitude double precision not null
    check (latitude between -56.0 and -17.0),
  longitude double precision not null
    check (longitude between -76.0 and -66.0),
  location geography(point, 4326)
    generated always as (
      st_setsrid(st_makepoint(longitude, latitude), 4326)::geography
    ) stored,
  erut_number text,
  commercial_patent text,
  verification_status public.verification_status not null default 'pending',
  verified_at timestamptz,
  logo_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint merchants_business_name_len check (char_length(business_name) between 2 and 120),
  constraint merchants_comuna_len check (char_length(comuna) between 2 and 80)
);

create index merchants_location_gix on public.merchants using gist (location);
create index merchants_comuna_idx on public.merchants (comuna);
create index merchants_verification_idx on public.merchants (verification_status);
create index merchants_business_name_trgm on public.merchants
  using gin (business_name extensions.gin_trgm_ops);

create trigger merchants_set_updated_at
before update on public.merchants
for each row execute function public.set_updated_at();

-- Impide auto-verificación desde el cliente (solo service role / admin)
create or replace function public.protect_merchant_verification()
returns trigger
language plpgsql
as $$
begin
  if auth.role() = 'authenticated' then
    new.verification_status := old.verification_status;
    new.verified_at := old.verified_at;
  end if;
  return new;
end;
$$;

create trigger merchants_protect_verification
before update on public.merchants
for each row execute function public.protect_merchant_verification();

-- -----------------------------------------------------------------------------
-- alerts (feed de seguridad hiperlocal + SOS)
-- -----------------------------------------------------------------------------

create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  type public.alert_type not null,
  title text not null,
  description text not null,
  latitude double precision not null
    check (latitude between -56.0 and -17.0),
  longitude double precision not null
    check (longitude between -76.0 and -66.0),
  location geography(point, 4326)
    generated always as (
      st_setsrid(st_makepoint(longitude, latitude), 4326)::geography
    ) stored,
  evidence_path text, -- path en bucket alert-evidence
  radius_km smallint not null default 3
    check (radius_km in (1, 3, 5)),
  is_active boolean not null default true,
  expires_at timestamptz not null default (timezone('utc', now()) + interval '24 hours'),
  created_at timestamptz not null default timezone('utc', now()),
  constraint alerts_title_len check (char_length(title) between 4 and 120),
  constraint alerts_description_len check (char_length(description) between 8 and 1000)
);

create index alerts_location_gix on public.alerts using gist (location);
create index alerts_created_at_idx on public.alerts (created_at desc);
create index alerts_type_idx on public.alerts (type);
create index alerts_active_idx on public.alerts (is_active, expires_at);

-- RPC: alertas cercanas (geofencing server-side — base del feed)
create or replace function public.get_nearby_alerts(
  p_lat double precision,
  p_lng double precision,
  p_radius_km double precision default 3,
  p_limit int default 50
)
returns setof public.alerts
language sql
stable
security invoker
set search_path = public
as $$
  select a.*
  from public.alerts a
  where a.is_active = true
    and a.expires_at > timezone('utc', now())
    and st_dwithin(
      a.location,
      st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography,
      p_radius_km * 1000.0
    )
  order by a.created_at desc
  limit least(coalesce(p_limit, 50), 100);
$$;

-- -----------------------------------------------------------------------------
-- group_purchases + reservations (Compra Junta B2B)
-- -----------------------------------------------------------------------------

create table public.group_purchases (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.merchants (id) on delete restrict,
  title text not null,
  description text,
  supplier_name text not null,
  product_name text not null,
  region text not null,
  comuna text not null,
  unit_label text not null default 'cajas',
  target_units integer not null check (target_units > 0),
  committed_units integer not null default 0 check (committed_units >= 0),
  min_units_per_reserve integer not null default 1 check (min_units_per_reserve > 0),
  max_units_per_reserve integer check (
    max_units_per_reserve is null or max_units_per_reserve >= min_units_per_reserve
  ),
  wholesale_price_clp integer not null check (wholesale_price_clp >= 0),
  retail_price_clp integer not null check (retail_price_clp >= wholesale_price_clp),
  image_url text,
  status public.group_purchase_status not null default 'open',
  closes_at timestamptz not null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint group_purchases_title_len check (char_length(title) between 4 and 140),
  constraint group_purchases_committed_lte_target check (committed_units <= target_units)
);

create index group_purchases_comuna_status_idx
  on public.group_purchases (comuna, status);
create index group_purchases_closes_at_idx
  on public.group_purchases (closes_at);

create trigger group_purchases_set_updated_at
before update on public.group_purchases
for each row execute function public.set_updated_at();

create table public.group_purchase_reservations (
  id uuid primary key default gen_random_uuid(),
  group_purchase_id uuid not null references public.group_purchases (id) on delete cascade,
  merchant_id uuid not null references public.merchants (id) on delete cascade,
  units integer not null check (units > 0),
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  unique (group_purchase_id, merchant_id)
);

create index group_purchase_reservations_purchase_idx
  on public.group_purchase_reservations (group_purchase_id);

-- Mantener committed_units en sync (barra de progreso en tiempo real)
create or replace function public.refresh_group_purchase_committed()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_purchase_id uuid;
  v_total integer;
  v_target integer;
begin
  v_purchase_id := coalesce(new.group_purchase_id, old.group_purchase_id);

  select coalesce(sum(units), 0)
    into v_total
  from public.group_purchase_reservations
  where group_purchase_id = v_purchase_id;

  select target_units into v_target
  from public.group_purchases
  where id = v_purchase_id;

  update public.group_purchases
  set
    committed_units = v_total,
    status = case
      when status in ('fulfilled', 'cancelled') then status
      when v_total >= v_target then 'locked'::public.group_purchase_status
      else 'open'::public.group_purchase_status
    end,
    updated_at = timezone('utc', now())
  where id = v_purchase_id;

  return coalesce(new, old);
end;
$$;

create trigger group_purchase_reservations_refresh
after insert or update or delete on public.group_purchase_reservations
for each row execute function public.refresh_group_purchase_committed();

-- Reserva atómica con validaciones de cupo (evita oversell)
create or replace function public.reserve_group_purchase(
  p_purchase_id uuid,
  p_units integer,
  p_notes text default null
)
returns public.group_purchase_reservations
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_merchant_id uuid := public.current_merchant_id();
  v_purchase public.group_purchases;
  v_row public.group_purchase_reservations;
begin
  if v_merchant_id is null then
    raise exception 'Debes tener un comercio registrado para reservar';
  end if;

  if not public.is_verified_merchant() then
    raise exception 'Solo comercios verificados pueden reservar en Compra Junta';
  end if;

  select * into v_purchase
  from public.group_purchases
  where id = p_purchase_id
  for update;

  if not found then
    raise exception 'Oferta no encontrada';
  end if;

  if v_purchase.status <> 'open' or v_purchase.closes_at <= timezone('utc', now()) then
    raise exception 'Esta Compra Junta ya no acepta reservas';
  end if;

  if p_units < v_purchase.min_units_per_reserve then
    raise exception 'Mínimo % unidades', v_purchase.min_units_per_reserve;
  end if;

  if v_purchase.max_units_per_reserve is not null
     and p_units > v_purchase.max_units_per_reserve then
    raise exception 'Máximo % unidades', v_purchase.max_units_per_reserve;
  end if;

  if v_purchase.committed_units + p_units > v_purchase.target_units then
    raise exception 'No hay cupo suficiente. Faltan % unidades',
      v_purchase.target_units - v_purchase.committed_units;
  end if;

  insert into public.group_purchase_reservations (
    group_purchase_id, merchant_id, units, notes
  )
  values (p_purchase_id, v_merchant_id, p_units, p_notes)
  on conflict (group_purchase_id, merchant_id)
  do update set
    units = excluded.units,
    notes = excluded.notes
  returning * into v_row;

  return v_row;
end;
$$;

-- -----------------------------------------------------------------------------
-- marketplace_items (maquinaria, liquidación, servicios)
-- -----------------------------------------------------------------------------

create table public.marketplace_items (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.merchants (id) on delete cascade,
  kind public.marketplace_kind not null,
  title text not null,
  description text not null,
  price_clp integer not null check (price_clp >= 0),
  region text not null,
  comuna text not null,
  latitude double precision
    check (latitude is null or latitude between -56.0 and -17.0),
  longitude double precision
    check (longitude is null or longitude between -76.0 and -66.0),
  location geography(point, 4326)
    generated always as (
      case
        when latitude is null or longitude is null then null
        else st_setsrid(st_makepoint(longitude, latitude), 4326)::geography
      end
    ) stored,
  image_paths text[] not null default '{}',
  status public.marketplace_status not null default 'active',
  expires_at timestamptz, -- útil para liquidación de stock cercano a vencer
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint marketplace_title_len check (char_length(title) between 4 and 140),
  constraint marketplace_description_len check (char_length(description) between 8 and 2000)
);

create index marketplace_items_comuna_kind_idx
  on public.marketplace_items (comuna, kind)
  where status = 'active';
create index marketplace_items_location_gix
  on public.marketplace_items using gist (location);
create index marketplace_items_created_at_idx
  on public.marketplace_items (created_at desc);

create trigger marketplace_items_set_updated_at
before update on public.marketplace_items
for each row execute function public.set_updated_at();

-- -----------------------------------------------------------------------------
-- reviews (foro validador / recomendaciones de la comunidad)
-- -----------------------------------------------------------------------------

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  reviewer_id uuid not null references public.merchants (id) on delete cascade,
  -- Uno de los dos targets (comercio o proveedor externo nombrado)
  target_merchant_id uuid references public.merchants (id) on delete cascade,
  target_provider_name text,
  rating smallint not null check (rating between 1 and 5),
  comment text not null,
  service_category text, -- ej: refrigeracion, contador, gasfiter
  created_at timestamptz not null default timezone('utc', now()),
  constraint reviews_comment_len check (char_length(comment) between 8 and 1000),
  constraint reviews_has_target check (
    (target_merchant_id is not null and target_provider_name is null)
    or (target_merchant_id is null and target_provider_name is not null)
  ),
  constraint reviews_no_self check (
    target_merchant_id is null or target_merchant_id <> reviewer_id
  )
);

create unique index reviews_unique_merchant_review
  on public.reviews (reviewer_id, target_merchant_id)
  where target_merchant_id is not null;

create unique index reviews_unique_provider_review
  on public.reviews (reviewer_id, lower(target_provider_name))
  where target_provider_name is not null;

create index reviews_target_merchant_idx on public.reviews (target_merchant_id);
create index reviews_rating_idx on public.reviews (rating);

-- -----------------------------------------------------------------------------
-- Row Level Security
-- -----------------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.merchants enable row level security;
alter table public.alerts enable row level security;
alter table public.group_purchases enable row level security;
alter table public.group_purchase_reservations enable row level security;
alter table public.marketplace_items enable row level security;
alter table public.reviews enable row level security;

-- profiles
create policy "profiles_select_authenticated"
  on public.profiles for select
  to authenticated
  using (true);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- merchants
create policy "merchants_select_active"
  on public.merchants for select
  to authenticated
  using (is_active = true or user_id = auth.uid());

create policy "merchants_insert_own"
  on public.merchants for insert
  to authenticated
  with check (user_id = auth.uid());

create policy "merchants_update_own"
  on public.merchants for update
  to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- alerts: lectura de activas; escritura solo dueño del comercio (idealmente verificado)
create policy "alerts_select_active"
  on public.alerts for select
  to authenticated
  using (is_active = true and expires_at > timezone('utc', now()));

create policy "alerts_insert_own_merchant"
  on public.alerts for insert
  to authenticated
  with check (
    merchant_id = public.current_merchant_id()
    and public.is_verified_merchant()
  );

create policy "alerts_update_own"
  on public.alerts for update
  to authenticated
  using (merchant_id = public.current_merchant_id())
  with check (merchant_id = public.current_merchant_id());

-- group_purchases
create policy "group_purchases_select_authenticated"
  on public.group_purchases for select
  to authenticated
  using (true);

create policy "group_purchases_insert_verified"
  on public.group_purchases for insert
  to authenticated
  with check (
    created_by = public.current_merchant_id()
    and public.is_verified_merchant()
  );

create policy "group_purchases_update_creator"
  on public.group_purchases for update
  to authenticated
  using (created_by = public.current_merchant_id())
  with check (created_by = public.current_merchant_id());

-- reservations
create policy "reservations_select_authenticated"
  on public.group_purchase_reservations for select
  to authenticated
  using (true);

create policy "reservations_insert_own"
  on public.group_purchase_reservations for insert
  to authenticated
  with check (
    merchant_id = public.current_merchant_id()
    and public.is_verified_merchant()
  );

create policy "reservations_update_own"
  on public.group_purchase_reservations for update
  to authenticated
  using (merchant_id = public.current_merchant_id())
  with check (merchant_id = public.current_merchant_id());

create policy "reservations_delete_own"
  on public.group_purchase_reservations for delete
  to authenticated
  using (merchant_id = public.current_merchant_id());

-- marketplace
create policy "marketplace_select_active_or_own"
  on public.marketplace_items for select
  to authenticated
  using (status = 'active' or seller_id = public.current_merchant_id());

create policy "marketplace_insert_verified"
  on public.marketplace_items for insert
  to authenticated
  with check (
    seller_id = public.current_merchant_id()
    and public.is_verified_merchant()
  );

create policy "marketplace_update_own"
  on public.marketplace_items for update
  to authenticated
  using (seller_id = public.current_merchant_id())
  with check (seller_id = public.current_merchant_id());

-- reviews
create policy "reviews_select_authenticated"
  on public.reviews for select
  to authenticated
  using (true);

create policy "reviews_insert_verified"
  on public.reviews for insert
  to authenticated
  with check (
    reviewer_id = public.current_merchant_id()
    and public.is_verified_merchant()
  );

create policy "reviews_update_own"
  on public.reviews for update
  to authenticated
  using (reviewer_id = public.current_merchant_id())
  with check (reviewer_id = public.current_merchant_id());

create policy "reviews_delete_own"
  on public.reviews for delete
  to authenticated
  using (reviewer_id = public.current_merchant_id());

-- -----------------------------------------------------------------------------
-- Realtime (alertas + progreso Compra Junta)
-- -----------------------------------------------------------------------------

alter publication supabase_realtime add table public.alerts;
alter publication supabase_realtime add table public.group_purchases;
alter publication supabase_realtime add table public.group_purchase_reservations;

-- -----------------------------------------------------------------------------
-- Storage buckets (evidencias SOS + fotos marketplace)
-- -----------------------------------------------------------------------------

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  (
    'alert-evidence',
    'alert-evidence',
    false,
    5242880, -- 5 MB
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'marketplace-images',
    'marketplace-images',
    true,
    5242880,
    array['image/jpeg', 'image/png', 'image/webp']
  ),
  (
    'merchant-logos',
    'merchant-logos',
    true,
    2097152,
    array['image/jpeg', 'image/png', 'image/webp']
  )
on conflict (id) do nothing;

-- Evidencia de alertas: solo autenticados leen; dueño sube bajo su user_id/
create policy "alert_evidence_select_authenticated"
  on storage.objects for select
  to authenticated
  using (bucket_id = 'alert-evidence');

create policy "alert_evidence_insert_own_folder"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'alert-evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "alert_evidence_delete_own_folder"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'alert-evidence'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "marketplace_images_select_public"
  on storage.objects for select
  to public
  using (bucket_id = 'marketplace-images');

create policy "marketplace_images_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'marketplace-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "marketplace_images_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'marketplace-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "merchant_logos_select_public"
  on storage.objects for select
  to public
  using (bucket_id = 'merchant-logos');

create policy "merchant_logos_insert_own"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'merchant-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "merchant_logos_update_own"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'merchant-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "merchant_logos_delete_own"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'merchant-logos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- -----------------------------------------------------------------------------
-- Grants
-- -----------------------------------------------------------------------------

grant usage on schema public to anon, authenticated;
grant select on all tables in schema public to authenticated;
grant insert, update, delete on all tables in schema public to authenticated;
grant execute on function public.get_nearby_alerts(double precision, double precision, double precision, int) to authenticated;
grant execute on function public.reserve_group_purchase(uuid, integer, text) to authenticated;
grant execute on function public.current_merchant_id() to authenticated;
grant execute on function public.is_verified_merchant() to authenticated;
