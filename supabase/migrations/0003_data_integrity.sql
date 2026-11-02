-- MEDCID data integrity before external beta

create unique index if not exists subjects_user_name_ci_unique
on public.subjects (user_id, lower(name));

create unique index if not exists topics_user_subject_name_ci_unique
on public.topics (user_id, subject_id, lower(name));

alter table public.question_logs
  add constraint question_logs_total_reasonable
  check (total <= 10000);

alter table public.question_logs
  add constraint question_logs_correct_reasonable
  check (correct <= 10000);
