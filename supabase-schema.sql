-- Run this in your Supabase SQL editor

-- Mood history table
create table if not exists mood_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  mood text not null,
  picks jsonb not null default '[]',
  created_at timestamptz not null default now()
);

-- Index for fast user lookups
create index if not exists mood_history_user_id_idx on mood_history(user_id);
create index if not exists mood_history_created_at_idx on mood_history(created_at desc);

-- Row Level Security — users can only see their own history
alter table mood_history enable row level security;

create policy "Users can read own history"
  on mood_history for select
  using (auth.uid() = user_id);

create policy "Users can insert own history"
  on mood_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete own history"
  on mood_history for delete
  using (auth.uid() = user_id);
