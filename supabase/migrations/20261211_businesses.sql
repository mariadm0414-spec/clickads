-- Proyectos (negocios) de ClickAds con su kit de marca.
-- Ejecutar una vez en Supabase → SQL Editor.
create table if not exists public.businesses (
    id          text primary key,
    user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
    name        text not null,
    description text,
    brand_kit   jsonb,
    created_at  timestamptz not null default now(),
    updated_at  timestamptz not null default now()
);

create index if not exists businesses_user_id_idx on public.businesses (user_id);

alter table public.businesses enable row level security;

-- Cada persona solo ve y edita sus propios proyectos.
drop policy if exists "businesses_select_own" on public.businesses;
create policy "businesses_select_own" on public.businesses
    for select using (auth.uid() = user_id);

drop policy if exists "businesses_insert_own" on public.businesses;
create policy "businesses_insert_own" on public.businesses
    for insert with check (auth.uid() = user_id);

drop policy if exists "businesses_update_own" on public.businesses;
create policy "businesses_update_own" on public.businesses
    for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "businesses_delete_own" on public.businesses;
create policy "businesses_delete_own" on public.businesses
    for delete using (auth.uid() = user_id);
