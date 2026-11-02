import { FormEvent, useEffect, useMemo, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import {
  createExam,
  createSubject,
  getProfile,
  listExams,
  listSubjects,
  saveProfile,
} from '../lib/academic'
import { rankPriorities } from '../lib/priority'
import type { Exam, Profile, Subject } from '../types/domain'

type Props = {
  user: User
  onSignOut: () => Promise<void>
}

export default function Dashboard({ user, onSignOut }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [loading, setLoading] = useState(true)
  const [notice, setNotice] = useState('')

  const [displayName, setDisplayName] = useState('')
  const [institution, setInstitution] = useState('')
  const [semester, setSemester] = useState('')

  const [subjectName, setSubjectName] = useState('')
  const [subjectWeight, setSubjectWeight] = useState('5')

  const [examSubjectId, setExamSubjectId] = useState('')
  const [examTitle, setExamTitle] = useState('AP')
  const [examDate, setExamDate] = useState('')

  async function reload() {
    const [nextProfile, nextSubjects, nextExams] = await Promise.all([
      getProfile(user.id),
      listSubjects(user.id),
      listExams(user.id),
    ])

    setProfile(nextProfile)
    setSubjects(nextSubjects)
    setExams(nextExams)

    setDisplayName(nextProfile?.display_name ?? '')
    setInstitution(nextProfile?.institution ?? '')
    setSemester(nextProfile?.semester?.toString() ?? '')

    if (!examSubjectId && nextSubjects[0]) {
      setExamSubjectId(nextSubjects[0].id)
    }
  }

  useEffect(() => {
    reload()
      .catch((error: unknown) => {
        setNotice(error instanceof Error ? error.message : 'Falha ao carregar dados.')
      })
      .finally(() => setLoading(false))
    // user.id is stable for the authenticated session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id])

  const nextExamBySubject = useMemo(() => {
    const map = new Map<string, Exam>()
    const today = new Date().toISOString().slice(0, 10)

    for (const exam of exams) {
      if (exam.exam_date < today) continue
      if (!map.has(exam.subject_id)) map.set(exam.subject_id, exam)
    }

    return map
  }, [exams])

  const priorities = useMemo(
    () =>
      rankPriorities(
        subjects.map((subject) => ({
          subject,
          exam: nextExamBySubject.get(subject.id),
        })),
      ),
    [subjects, nextExamBySubject],
  )

  async function submitProfile(event: FormEvent) {
    event.preventDefault()
    setNotice('')

    try {
      const saved = await saveProfile({
        user_id: user.id,
        display_name: displayName.trim() || null,
        institution: institution.trim() || null,
        course: 'Medicina',
        semester: semester ? Number(semester) : null,
      })

      setProfile(saved)
      setNotice('Perfil acadêmico salvo.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível salvar.')
    }
  }

  async function submitSubject(event: FormEvent) {
    event.preventDefault()
    if (!subjectName.trim()) return

    try {
      const created = await createSubject(
        user.id,
        subjectName,
        Number(subjectWeight),
      )

      setSubjects((current) => [...current, created])
      setSubjectName('')
      if (!examSubjectId) setExamSubjectId(created.id)
      setNotice('Disciplina adicionada.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível adicionar.')
    }
  }

  async function submitExam(event: FormEvent) {
    event.preventDefault()
    if (!examSubjectId || !examDate || !examTitle.trim()) return

    try {
      const created = await createExam(
        user.id,
        examSubjectId,
        examTitle,
        examDate,
      )

      setExams((current) =>
        [...current, created].sort((a, b) =>
          a.exam_date.localeCompare(b.exam_date),
        ),
      )
      setExamTitle('AP')
      setExamDate('')
      setNotice('Avaliação adicionada.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível adicionar.')
    }
  }

  if (loading) {
    return <main className="shell">Carregando seu semestre…</main>
  }

  const needsOnboarding =
    !profile?.semester || !profile?.institution || subjects.length === 0

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">MEDCID</span>
          <strong>{profile?.display_name || user.email}</strong>
        </div>
        <button className="secondary compact" onClick={onSignOut}>Sair</button>
      </header>

      {notice && <div className="notice">{notice}</div>}

      <section className="today-panel">
        <div>
          <span className="eyebrow">HOJE</span>
          <h1>O que merece sua atenção agora.</h1>
          <p>
            A primeira versão do motor MEDCID combina proximidade da prova e
            peso da disciplina. Tópicos, domínio e revisões serão incorporados
            na próxima etapa.
          </p>
        </div>

        <div className="priority-list">
          {priorities.slice(0, 3).map((item, index) => (
            <article className="priority-card" key={item.subjectId}>
              <span className="priority-rank">0{index + 1}</span>
              <div>
                <strong>{item.subjectName}</strong>
                <p>{item.reason.join(' · ')}</p>
              </div>
              <b>{item.score}</b>
            </article>
          ))}

          {!priorities.length && (
            <div className="empty-state">
              Cadastre sua primeira disciplina para o MEDCID começar a priorizar.
            </div>
          )}
        </div>
      </section>

      <section className="grid-two">
        <form className="panel" onSubmit={submitProfile}>
          <div className="panel-heading">
            <span className="eyebrow">01 · CONTEXTO</span>
            <h2>{needsOnboarding ? 'Configure seu semestre' : 'Seu perfil acadêmico'}</h2>
          </div>

          <label>Como quer ser chamado?</label>
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="Cid"
          />

          <label>Faculdade</label>
          <input
            value={institution}
            onChange={(event) => setInstitution(event.target.value)}
            placeholder="UEA"
          />

          <label>Período</label>
          <input
            type="number"
            min="1"
            max="12"
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
            placeholder="6"
          />

          <button type="submit">Salvar contexto</button>
        </form>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">02 · DISCIPLINAS</span>
            <h2>O que você está cursando?</h2>
          </div>

          <form className="inline-form" onSubmit={submitSubject}>
            <input
              value={subjectName}
              onChange={(event) => setSubjectName(event.target.value)}
              placeholder="Clínica Médica II"
              required
            />
            <select
              value={subjectWeight}
              onChange={(event) => setSubjectWeight(event.target.value)}
              aria-label="Peso da disciplina"
            >
              {[1,2,3,4,5,6,7,8,9,10].map((value) => (
                <option key={value} value={value}>Peso {value}</option>
              ))}
            </select>
            <button type="submit">Adicionar</button>
          </form>

          <div className="chip-list">
            {subjects.map((subject) => (
              <span className="chip" key={subject.id}>
                {subject.name} · {subject.priority_weight}/10
              </span>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">03 · PROVAS</span>
            <h2>Qual é o próximo prazo?</h2>
          </div>

          <form className="stack-form" onSubmit={submitExam}>
            <select
              value={examSubjectId}
              onChange={(event) => setExamSubjectId(event.target.value)}
              required
            >
              <option value="">Selecione uma disciplina</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <input
              value={examTitle}
              onChange={(event) => setExamTitle(event.target.value)}
              placeholder="AP2"
              required
            />

            <input
              type="date"
              value={examDate}
              onChange={(event) => setExamDate(event.target.value)}
              required
            />

            <button type="submit" disabled={!subjects.length}>
              Adicionar avaliação
            </button>
          </form>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">PRÓXIMO</span>
            <h2>Motor adaptativo</h2>
          </div>
          <p>
            A próxima entrega adiciona assuntos, dificuldade, domínio e revisões.
            Esses dados alimentam a fórmula que já está implementada no código.
          </p>
          <div className="formula">
            urgência + peso + pendências + dificuldade + domínio + revisões
          </div>
        </div>
      </section>
    </main>
  )
}
