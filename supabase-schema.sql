-- =====================================================================
-- OUTLAWS TCG — Schéma Supabase
-- À exécuter une seule fois dans : Supabase → SQL Editor → New query → Run
-- =====================================================================

-- Table des sauvegardes : une ligne par joueur, progression en JSON.
create table if not exists public.saves (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  data       jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Sécurité au niveau des lignes : chaque joueur n'accède qu'à SA sauvegarde.
alter table public.saves enable row level security;

drop policy if exists "saves_select_own" on public.saves;
create policy "saves_select_own"
  on public.saves for select
  using (auth.uid() = user_id);

drop policy if exists "saves_insert_own" on public.saves;
create policy "saves_insert_own"
  on public.saves for insert
  with check (auth.uid() = user_id);

drop policy if exists "saves_update_own" on public.saves;
create policy "saves_update_own"
  on public.saves for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- (facultatif) met à jour updated_at automatiquement
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

drop trigger if exists trg_saves_touch on public.saves;
create trigger trg_saves_touch
  before update on public.saves
  for each row execute function public.touch_updated_at();
