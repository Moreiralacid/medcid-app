-- MEDCID commercial foundation
-- Every user-owned table uses auth.uid() through RLS.

create extension if not exists pgcrypto;

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  institution text,
  course text not null default 'Medicina',
  semester smallint check (semester between 1 and 12),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.subjects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  priority_weight smallint not null default 5 check (priority_weight between 1 and 10),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id)
);

create table public.topics (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null,
  name text not null,
  difficulty smallint not null default 3 check (difficulty between 1 and 5),
  mastery smallint not null default 1 check (mastery between 1 and 5),
  status text not null default 'pending' check (status in ('pending','active','done','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  foreign key (subject_id, user_id)
    references public.subjects(id, user_id)
    on delete cascade
);

create table public.exams (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null,
  title text not null,
  exam_date date not null,
  weight numeric(6,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  foreign key (subject_id, user_id)
    references public.subjects(id, user_id)
    on delete cascade
);

create table public.study_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  status text not null default 'active' check (status in ('draft','active','completed','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (id, user_id),
  check (ends_on >= starts_on)
);

create table public.study_plan_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  plan_id uuid not null,
  subject_id uuid,
  topic_id uuid,
  scheduled_for date not null,
  kind text not null check (kind in ('theory','questions','review','class','other')),
  minutes integer not null default 30 check (minutes between 1 and 720),
  status text not null default 'pending' check (status in ('pending','partial','completed','skipped')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (plan_id, user_id)
    references public.study_plans(id, user_id)
    on delete cascade,
  foreign key (subject_id, user_id)
    references public.subjects(id, user_id)
    on delete cascade,
  foreign key (topic_id, user_id)
    references public.topics(id, user_id)
    on delete cascade
);

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id uuid not null,
  due_on date not null,
  interval_days integer not null default 1 check (interval_days >= 1),
  status text not null default 'pending' check (status in ('pending','completed','skipped')),
  completed_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key (topic_id, user_id)
    references public.topics(id, user_id)
    on delete cascade
);

create table public.question_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_id uuid not null,
  topic_id uuid,
  occurred_on date not null default current_date,
  total integer not null check (total > 0),
  correct integer not null check (correct >= 0 and correct <= total),
  created_at timestamptz not null default now(),
  foreign key (subject_id, user_id)
    references public.subjects(id, user_id)
    on delete cascade,
  foreign key (topic_id, user_id)
    references public.topics(id, user_id)
    on delete set null
);

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  provider text not null,
  provider_customer_id text,
  provider_subscription_id text,
  plan text not null default 'free',
  status text not null default 'inactive',
  current_period_end timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_events (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users(id) on delete set null,
  event_name text not null,
  properties jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now()
);

-- Enable Row Level Security
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.topics enable row level security;
alter table public.exams enable row level security;
alter table public.study_plans enable row level security;
alter table public.study_plan_items enable row level security;
alter table public.reviews enable row level security;
alter table public.question_logs enable row level security;
alter table public.subscriptions enable row level security;
alter table public.product_events enable row level security;

-- Profiles
create policy profiles_select_own on public.profiles
for select to authenticated using ((select auth.uid()) = user_id);

create policy profiles_insert_own on public.profiles
for insert to authenticated with check ((select auth.uid()) = user_id);

create policy profiles_update_own on public.profiles
for update to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Generic user-owned CRUD tables
create policy subjects_own on public.subjects
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy topics_own on public.topics
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy exams_own on public.exams
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy study_plans_own on public.study_plans
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy study_plan_items_own on public.study_plan_items
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy reviews_own on public.reviews
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

create policy question_logs_own on public.question_logs
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Subscription is readable by its owner, but client-side writes are intentionally denied.
create policy subscriptions_select_own on public.subscriptions
for select to authenticated
using ((select auth.uid()) = user_id);

-- Product events: users may insert only events for themselves and may not read raw event rows.
create policy product_events_insert_own on public.product_events
for insert to authenticated
with check ((select auth.uid()) = user_id);

-- Helpful indexes
create index subjects_user_id_idx on public.subjects(user_id);
create index topics_user_subject_idx on public.topics(user_id, subject_id);
create index exams_user_date_idx on public.exams(user_id, exam_date);
create index plan_items_user_date_idx on public.study_plan_items(user_id, scheduled_for);
create index reviews_user_due_idx on public.reviews(user_id, due_on);
create index question_logs_user_date_idx on public.question_logs(user_id, occurred_on);
create index product_events_user_date_idx on public.product_events(user_id, occurred_at);
