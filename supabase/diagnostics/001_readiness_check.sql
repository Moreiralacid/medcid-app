-- MEDCID / Supabase readiness check (read-only).
-- Run in Supabase SQL Editor after reviewing and applying migrations 0001..0004.
-- It reports expected objects and permissions; it does NOT simulate two-user RLS.

with expected_tables(name) as (
  values
    ('profiles'), ('subjects'), ('topics'), ('exams'),
    ('reviews'), ('question_logs'), ('study_plans'),
    ('study_plan_items'), ('subscriptions'), ('product_events')
),
table_checks as (
  select
    'table:' || e.name as check_name,
    case when c.oid is null then 'FAIL'
         when c.relrowsecurity is false then 'FAIL'
         else 'PASS' end as result,
    case when c.oid is null then 'missing'
         when c.relrowsecurity is false then 'RLS disabled'
         else 'exists; RLS enabled' end as detail
  from expected_tables e
  left join pg_catalog.pg_namespace n
    on n.nspname = 'public'
  left join pg_catalog.pg_class c
    on c.relnamespace = n.oid
   and c.relname = e.name
   and c.relkind in ('r','p')
),
policy_checks as (
  select
    'policy:' || e.name as check_name,
    case when count(p.policyname) > 0 then 'PASS' else 'FAIL' end as result,
    count(p.policyname)::text || ' policies' as detail
  from expected_tables e
  left join pg_catalog.pg_policies p
    on p.schemaname = 'public' and p.tablename = e.name
  group by e.name
),
index_checks as (
  select
    'index:' || idx.name as check_name,
    case when pg_catalog.to_regclass('public.' || idx.name) is null
         then 'FAIL' else 'PASS' end as result,
    'expected unique index' as detail
  from (values
    ('subjects_user_name_ci_unique'),
    ('topics_user_subject_name_ci_unique'),
    ('study_plans_one_active_per_user')
  ) idx(name)
),
function_checks as (
  select
    'rpc:replace_active_study_plan' as check_name,
    case
      when p.oid is null then 'FAIL'
      when p.prosecdef then 'FAIL'
      when not pg_catalog.has_function_privilege(
        'authenticated', p.oid, 'EXECUTE') then 'FAIL'
      when pg_catalog.has_function_privilege(
        'anon', p.oid, 'EXECUTE') then 'FAIL'
      else 'PASS'
    end as result,
    case
      when p.oid is null then 'missing'
      when p.prosecdef then 'must be SECURITY INVOKER'
      else 'RPC grants checked' end as detail
  from (select pg_catalog.to_regprocedure(
    'public.replace_active_study_plan(date,date,jsonb)'
  ) as oid) fn
  left join pg_catalog.pg_proc p on p.oid = fn.oid
),
trigger_checks as (
  select
    'trigger:on_auth_user_created' as check_name,
    case when exists (
      select 1
      from pg_catalog.pg_trigger t
      join pg_catalog.pg_class c on c.oid = t.tgrelid
      join pg_catalog.pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'auth'
        and c.relname = 'users'
        and t.tgname = 'on_auth_user_created'
        and not t.tgisinternal
        and t.tgenabled <> 'D'
    ) then 'PASS' else 'FAIL' end as result,
    'must create profile and Free subscription for invited accounts' as detail
)
select * from table_checks
union all select * from policy_checks
union all select * from index_checks
union all select * from function_checks
union all select * from trigger_checks
order by check_name;
