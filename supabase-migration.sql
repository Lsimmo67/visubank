-- =============================================================
-- Supabase Migration: Multi-device sync for STRAS Finance
-- Execute this in Supabase SQL Editor (Dashboard > SQL Editor)
-- =============================================================

-- 1. Accounts table
create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  type text not null check (type in ('checking', 'savings', 'business', 'cash')),
  balance bigint not null default 0,
  color text not null default '#6366F1',
  emoji text not null default 'wallet',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Transactions table
create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  account_id uuid references public.accounts(id) on delete cascade not null,
  description text not null,
  amount bigint not null,
  category text not null,
  type text not null check (type in ('expense', 'income')),
  date timestamptz not null,
  notes text,
  tags text[],
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Recurring transactions table
create table public.recurring_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  account_id uuid references public.accounts(id) on delete cascade not null,
  type text not null check (type in ('expense', 'income')),
  amount bigint not null,
  category text not null,
  label text not null,
  frequency text not null check (frequency in ('daily', 'weekly', 'biweekly', 'monthly', 'quarterly', 'yearly')),
  start_date text not null,
  end_date text,
  day_of_month integer,
  day_of_week integer,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Indexes for performance
create index idx_accounts_user_id on public.accounts(user_id);
create index idx_transactions_user_id on public.transactions(user_id);
create index idx_transactions_account_id on public.transactions(account_id);
create index idx_recurring_user_id on public.recurring_transactions(user_id);
create index idx_recurring_account_id on public.recurring_transactions(account_id);

-- 5. Auto-update updated_at trigger
create or replace function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger accounts_updated_at
  before update on public.accounts
  for each row execute function public.handle_updated_at();

create trigger transactions_updated_at
  before update on public.transactions
  for each row execute function public.handle_updated_at();

create trigger recurring_transactions_updated_at
  before update on public.recurring_transactions
  for each row execute function public.handle_updated_at();

-- 6. Row Level Security (RLS)
alter table public.accounts enable row level security;
alter table public.transactions enable row level security;
alter table public.recurring_transactions enable row level security;

-- Accounts RLS policies
create policy "Users can view own accounts"
  on public.accounts for select
  using (auth.uid() = user_id);

create policy "Users can insert own accounts"
  on public.accounts for insert
  with check (auth.uid() = user_id);

create policy "Users can update own accounts"
  on public.accounts for update
  using (auth.uid() = user_id);

create policy "Users can delete own accounts"
  on public.accounts for delete
  using (auth.uid() = user_id);

-- Transactions RLS policies
create policy "Users can view own transactions"
  on public.transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own transactions"
  on public.transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own transactions"
  on public.transactions for update
  using (auth.uid() = user_id);

create policy "Users can delete own transactions"
  on public.transactions for delete
  using (auth.uid() = user_id);

-- Recurring transactions RLS policies
create policy "Users can view own recurring_transactions"
  on public.recurring_transactions for select
  using (auth.uid() = user_id);

create policy "Users can insert own recurring_transactions"
  on public.recurring_transactions for insert
  with check (auth.uid() = user_id);

create policy "Users can update own recurring_transactions"
  on public.recurring_transactions for update
  using (auth.uid() = user_id);

create policy "Users can delete own recurring_transactions"
  on public.recurring_transactions for delete
  using (auth.uid() = user_id);

-- 7. Enable Realtime for all tables
alter publication supabase_realtime add table public.accounts;
alter publication supabase_realtime add table public.transactions;
alter publication supabase_realtime add table public.recurring_transactions;
