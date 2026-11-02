-- MEDCID: atomic weekly plan replacement + subject/topic integrity
-- Requires migrations 0001..0003. Apply only after reviewing against the actual database.

-- A topic always belongs to the same subject identified by the surrounding row.
-- The existing (topic_id, user_id) FK protects ownership, but not subject consistency.
alter table public.topics
  add constraint topics_id_subject_user_unique unique (id, subject_id, user_id);

alter table public.question_logs
  add constraint question_logs_topic_subject_owner_fk
  foreign key (topic_id, subject_id, user_id)
  references public.topics (id, subject_id, user_id)
  on delete cascade;

alter table public.study_plan_items
  add constraint study_plan_items_topic_requires_subject
  check (topic_id is null or subject_id is not null);

alter table public.study_plan_items
  add constraint study_plan_items_topic_subject_owner_fk
  foreign key (topic_id, subject_id, user_id)
  references public.topics (id, subject_id, user_id)
  on delete cascade;

-- Prevent multiple active plans even if a client attempts to bypass the planner.
create unique index if not exists study_plans_one_active_per_user
  on public.study_plans (user_id)
  where status = 'active';

-- A PostgreSQL function executes all statements in one transaction:
-- invalid or unauthorized plan items roll back the prior plan's archive too.
-- SECURITY INVOKER means all existing RLS policies still apply.
create or replace function public.replace_active_study_plan(
  p_starts_on date,
  p_ends_on date,
  p_items jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid;
  v_plan_id uuid;
  v_count integer;
begin
  v_user_id := auth.uid();
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '28000';
  end if;

  if p_starts_on is null or p_ends_on is null or
     p_ends_on < p_starts_on or p_ends_on > p_starts_on + 14 then
    raise exception 'Invalid plan date range' using errcode = '23514';
  end if;

  if p_items is null or jsonb_typeof(p_items) is distinct from 'array' then
    raise exception 'Plan items must be an array' using errcode = '23514';
  end if;

  v_count := jsonb_array_length(p_items);
  if v_count < 1 or v_count > 100 then
    raise exception 'Invalid number of plan items' using errcode = '23514';
  end if;

  if exists (
    select 1
    from jsonb_to_recordset(p_items) as item(
      subject_id uuid,
      topic_id uuid,
      scheduled_for date,
      kind text,
      minutes integer
    )
    where item.subject_id is null
       or item.scheduled_for is null
       or item.scheduled_for < p_starts_on
       or item.scheduled_for > p_ends_on
       or item.minutes is null
       or item.minutes < 1
       or item.minutes > 720
       or item.kind not in ('theory', 'questions', 'review', 'class', 'other')
       or item.kind is null
  ) then
    raise exception 'Invalid plan item' using errcode = '23514';
  end if;

  -- Serialize plan creation for the same authenticated user.
  perform pg_catalog.pg_advisory_xact_lock(
    pg_catalog.hashtextextended(v_user_id::text, 0)
  );

  update public.study_plans
     set status = 'archived'
   where user_id = v_user_id
     and status = 'active';

  insert into public.study_plans (user_id, starts_on, ends_on, status)
  values (v_user_id, p_starts_on, p_ends_on, 'active')
  returning id into v_plan_id;

  insert into public.study_plan_items (
    user_id, plan_id, subject_id, topic_id,
    scheduled_for, kind, minutes, status
  )
  select
    v_user_id,
    v_plan_id,
    item.subject_id,
    item.topic_id,
    item.scheduled_for,
    item.kind,
    item.minutes,
    'pending'
  from jsonb_to_recordset(p_items) as item(
    subject_id uuid,
    topic_id uuid,
    scheduled_for date,
    kind text,
    minutes integer
  );

  return v_plan_id;
end;
$$;

revoke all on function public.replace_active_study_plan(date, date, jsonb)
  from public, anon;
grant execute on function public.replace_active_study_plan(date, date, jsonb)
  to authenticated;
