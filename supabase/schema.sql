-- ============================================================
-- SCHEMA FACTUREO — à coller dans Supabase > SQL Editor > Run
-- ============================================================

-- Table entreprise de l'utilisateur (celui qui émet les factures)
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  siret text,
  address text,
  postal_code text,
  city text,
  email text,
  phone text,
  iban text,
  tva_number text,
  logo_url text,
  created_at timestamptz default now()
);

-- Clients de l'utilisateur
create table if not exists clients (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  email text,
  address text,
  postal_code text,
  city text,
  siret text,
  created_at timestamptz default now()
);

-- Documents (factures ET devis, distingués par "type")
create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  client_id uuid references clients(id) on delete set null,
  type text not null check (type in ('facture', 'devis')),
  number text not null,
  status text not null default 'brouillon'
    check (status in ('brouillon', 'envoye', 'paye', 'en_retard', 'accepte', 'refuse')),
  issue_date date not null default current_date,
  due_date date,
  notes text,
  total_ht numeric(10,2) not null default 0,
  total_tva numeric(10,2) not null default 0,
  total_ttc numeric(10,2) not null default 0,
  created_at timestamptz default now()
);

-- Lignes d'une facture/devis
create table if not exists document_items (
  id uuid primary key default gen_random_uuid(),
  document_id uuid references documents(id) on delete cascade not null,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price numeric(10,2) not null default 0,
  tva_rate numeric(5,2) not null default 20,
  position int not null default 0
);

-- ============================================================
-- SECURITE : Row Level Security — chaque user ne voit QUE ses données
-- ============================================================
alter table companies enable row level security;
alter table clients enable row level security;
alter table documents enable row level security;
alter table document_items enable row level security;

create policy "companies_owner" on companies
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "clients_owner" on clients
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "documents_owner" on documents
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "document_items_owner" on document_items
  for all using (
    exists (select 1 from documents d where d.id = document_id and d.user_id = auth.uid())
  ) with check (
    exists (select 1 from documents d where d.id = document_id and d.user_id = auth.uid())
  );

-- Index utiles
create index if not exists idx_clients_user on clients(user_id);
create index if not exists idx_documents_user on documents(user_id);
create index if not exists idx_documents_client on documents(client_id);
create index if not exists idx_items_document on document_items(document_id);
