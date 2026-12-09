-- Chạy một lần trong Supabase: SQL Editor > New query > dán > Run.
create table if not exists public.entries (
  kind text not null,
  id text not null,
  data jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (kind, id)
);

-- Bật RLS và cố ý không tạo policy nào:
-- chỉ server (dùng service_role key) đọc và ghi được, trình duyệt thì không.
alter table public.entries enable row level security;
