-- MEDCID STUDY — banco de questões v1 (formato medcid-questoes/v1)
-- Separa a BASE DE CONHECIMENTO (content_*, compartilhável, sem dados pessoais)
-- da BASE DE APRENDIZAGEM (question_attempts, privada por usuário via RLS).
-- Ver docs/FORMATO_QUESTAO_V1.md.

-- ---------------------------------------------------------------------------
-- Editores de conteúdo
-- ---------------------------------------------------------------------------
create table public.content_editors (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.content_editors enable row level security;
create policy content_editors_self_read on public.content_editors
for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.is_content_editor()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.content_editors e where e.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_content_editor() from public;
grant execute on function public.is_content_editor() to authenticated;

-- ---------------------------------------------------------------------------
-- Base de conhecimento
-- ---------------------------------------------------------------------------
create table public.content_subjects (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  period smallint check (period between 1 and 12),
  created_at timestamptz not null default now()
);

create table public.content_topics (
  id text primary key check (id ~ '^[a-z0-9]+([.-][a-z0-9]+)*$'),
  subject_slug text not null references public.content_subjects(slug),
  parent_id text references public.content_topics(id),
  name text not null,
  created_at timestamptz not null default now(),
  check (parent_id is null or parent_id <> id)
);
create index content_topics_subject_idx on public.content_topics(subject_slug);

create table public.content_sources (
  id text primary key,
  kind text not null check (kind in ('prova_antiga','compilado','apostila','aula','livro','diretriz','artigo','resumo_turma','autoral')),
  title text not null,
  institution text,
  cohort text,
  term text check (term is null or term ~ '^\d{4}\.[12]$'),
  assessment text,
  drive_id text,
  filename text,
  sha256 text check (sha256 is null or sha256 ~ '^[a-f0-9]{64}$'),
  url text,
  citation text,
  created_at timestamptz not null default now()
);

create table public.content_questions (
  id text primary key check (id ~ '^[a-z0-9]+([.-][a-z0-9]+)*$'),
  version integer not null default 1 check (version >= 1),
  subject_slug text not null references public.content_subjects(slug),
  type text not null check (type in ('objetiva','discursiva','verdadeiro_falso','imagem')),
  origin_kind text not null check (origin_kind in ('historica','adaptada','autoral')),
  source_id text references public.content_sources(id),
  source_page integer check (source_page >= 1),
  original_number text,
  origin_label text,
  reconstructed boolean not null default false,
  stem text not null,
  answer_key text check (answer_key ~ '^[A-H]$'),
  answer_expected text,
  answer_status text not null check (answer_status in ('oficial','fundamentado','inferido','divergente','sem_gabarito')),
  historical_key text check (historical_key ~ '^[A-H]$'),
  answer_references text[] not null default '{}',
  explanation text not null,
  explanation_authorship text not null check (explanation_authorship in ('humano','ia','ia_revisada')),
  explanation_reviewed_on date,
  update_note text,
  pitfalls text[] not null default '{}',
  difficulty smallint check (difficulty between 1 and 5),
  duplicate_of text references public.content_questions(id),
  tags text[] not null default '{}',
  status text not null default 'rascunho' check (status in ('rascunho','revisada','publicada','arquivada')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (origin_kind = 'autoral' or source_id is not null),
  check (duplicate_of is null or duplicate_of <> id),
  check (type = 'discursiva' or answer_status = 'sem_gabarito' or answer_key is not null)
);
create index content_questions_subject_idx on public.content_questions(subject_slug, status);
create index content_questions_source_idx on public.content_questions(source_id);

create trigger content_questions_set_updated_at
before update on public.content_questions
for each row execute function public.set_updated_at();

create table public.content_question_options (
  question_id text not null references public.content_questions(id) on delete cascade,
  key text not null check (key ~ '^[A-H]$'),
  text text not null,
  is_correct boolean not null default false,
  explanation text,
  primary key (question_id, key)
);

create table public.content_question_topics (
  question_id text not null references public.content_questions(id) on delete cascade,
  topic_id text not null references public.content_topics(id),
  is_primary boolean not null default false,
  primary key (question_id, topic_id)
);
create unique index content_question_topics_one_primary
on public.content_question_topics(question_id) where is_primary;

create table public.content_question_assets (
  id text primary key,
  question_id text not null references public.content_questions(id) on delete cascade,
  kind text not null check (kind in ('imagem','radiografia','foto_clinica','tabela','audio')),
  storage_path text,
  drive_id text,
  caption text,
  credit text,
  check (storage_path is not null or drive_id is not null)
);

create table public.content_question_issues (
  id uuid primary key default gen_random_uuid(),
  question_id text not null references public.content_questions(id) on delete cascade,
  kind text not null check (kind in ('gabarito_divergente','gabarito_desatualizado','duplicada','numeracao_divergente','comentario_nao_bate','enunciado_incompleto','imagem_ausente','fora_do_escopo','outro')),
  note text not null,
  related_question_id text references public.content_questions(id),
  status text not null default 'aberta' check (status in ('aberta','resolvida','aceita')),
  resolution text,
  "references" text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index content_question_issues_open_idx on public.content_question_issues(question_id) where status = 'aberta';

-- Avaliações do semestre apontam para ASSUNTOS (um assunto, várias provas, sem duplicar)
create table public.content_assessments (
  id text primary key,
  subject_slug text not null references public.content_subjects(slug),
  term text not null check (term ~ '^\d{4}\.[12]$'),
  label text not null,
  exam_date date,
  date_status text not null default 'a_confirmar' check (date_status in ('confirmada','prevista','a_confirmar'))
);
create table public.content_assessment_topics (
  assessment_id text not null references public.content_assessments(id) on delete cascade,
  topic_id text not null references public.content_topics(id),
  primary key (assessment_id, topic_id)
);

-- Objetivas: exatamente uma alternativa correta, igual a answer_key (checado no fim da transação)
create or replace function public.content_check_answer_consistency()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  q record;
  qid text;
  n_correct integer;
  correct_key text;
begin
  if tg_table_name = 'content_questions' then
    qid := new.id;
  else
    qid := new.question_id;
  end if;
  select * into q from public.content_questions where id = qid;
  if not found or q.type = 'discursiva' or q.answer_status = 'sem_gabarito' then
    return null;
  end if;
  select count(*), min(o.key) into n_correct, correct_key
  from public.content_question_options o
  where o.question_id = q.id and o.is_correct;
  if n_correct <> 1 or correct_key <> q.answer_key then
    raise exception 'Questão %: answer_key % não corresponde às alternativas corretas (% marcada(s))',
      q.id, q.answer_key, n_correct;
  end if;
  if q.answer_status = 'divergente' and not exists (
    select 1 from public.content_question_issues i where i.question_id = q.id
  ) then
    raise exception 'Questão %: gabarito divergente exige ao menos uma pendência registrada', q.id;
  end if;
  return null;
end;
$$;

create constraint trigger content_questions_answer_consistency
after insert or update on public.content_questions
deferrable initially deferred
for each row execute function public.content_check_answer_consistency();

create constraint trigger content_options_answer_consistency
after insert or update on public.content_question_options
deferrable initially deferred
for each row execute function public.content_check_answer_consistency();

-- RLS da base de conhecimento: leitura para autenticados, escrita só para editores
do $$
declare t text;
begin
  foreach t in array array[
    'content_subjects','content_topics','content_sources','content_questions',
    'content_question_options','content_question_topics','content_question_assets',
    'content_question_issues','content_assessments','content_assessment_topics'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (true)', t || '_read', t);
    execute format('create policy %I on public.%I for all to authenticated using ((select public.is_content_editor())) with check ((select public.is_content_editor()))', t || '_write', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Base de aprendizagem pessoal
-- ---------------------------------------------------------------------------
create table public.question_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.content_questions(id),
  question_version integer not null,
  attempted_at timestamptz not null default now(),
  mode text not null check (mode in ('original','recuperacao','revisao','simulado')),
  selected_key text check (selected_key ~ '^[A-H]$'),
  answer_text text,
  is_correct boolean,
  confidence smallint check (confidence between 1 and 3),
  seconds integer check (seconds between 0 and 7200),
  session_id uuid,
  error_cause text check (error_cause in ('conhecimento','leitura','raciocinio','distrator','memoria','chute','tempo')),
  note text,
  imported_from text,
  created_at timestamptz not null default now(),
  check (is_correct is not false or error_cause is not null or imported_from is not null)
);

-- REGRA DE ORTOPEDIA: o desempenho original é único e imutável
create unique index question_attempts_one_original
on public.question_attempts(user_id, question_id) where mode = 'original';
create index question_attempts_user_time_idx on public.question_attempts(user_id, attempted_at desc);

create or replace function public.question_attempts_protect_original()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.mode = 'original' then
    if tg_op = 'DELETE' then
      -- Exclusão da conta (cascata de auth.users) continua permitida (LGPD).
      if not exists (select 1 from auth.users u where u.id = old.user_id) then
        return old;
      end if;
      raise exception 'Tentativa original não pode ser apagada';
    end if;
    if new.selected_key is distinct from old.selected_key
       or new.is_correct is distinct from old.is_correct
       or new.mode is distinct from old.mode
       or new.question_id is distinct from old.question_id
       or new.attempted_at is distinct from old.attempted_at then
      raise exception 'Tentativa original é imutável; registre uma tentativa de recuperação';
    end if;
  end if;
  if tg_op = 'DELETE' then return old; end if;
  return new;
end;
$$;

create trigger question_attempts_protect_original
before update or delete on public.question_attempts
for each row execute function public.question_attempts_protect_original();

alter table public.question_attempts enable row level security;
create policy question_attempts_own on public.question_attempts
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

-- Desempenho por questão: original separado da última tentativa
create view public.question_performance
with (security_invoker = true) as
select
  a.user_id,
  a.question_id,
  bool_or(a.is_correct) filter (where a.mode = 'original') as original_correct,
  min(a.attempted_at) filter (where a.mode = 'original') as original_at,
  (array_agg(a.is_correct order by a.attempted_at desc))[1] as last_correct,
  max(a.attempted_at) as last_at,
  count(*) filter (where a.mode = 'recuperacao') as recovery_attempts
from public.question_attempts a
group by a.user_id, a.question_id;

-- Seed das disciplinas do 6º período
insert into public.content_subjects (slug, name, period) values
  ('clinica-medica-2', 'Clínica Médica II', 6),
  ('clinica-cirurgica-2', 'Clínica Cirúrgica II', 6),
  ('dermatologia', 'Dermatologia', 6),
  ('ortopedia', 'Traumato-Ortopedia', 6),
  ('urologia', 'Urologia', 6),
  ('medicina-legal', 'Medicina Legal', 6);
