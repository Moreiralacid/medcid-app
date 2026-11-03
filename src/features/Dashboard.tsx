import { FormEvent, useEffect, useMemo, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import {
  completePlanItem,
  completeReview,
  createExam,
  createQuestionLog,
  createReview,
  createStudyPlan,
  createSubject,
  createTopic,
  deleteExam,
  deleteQuestionLog,
  deleteReview,
  deleteSubject,
  deleteTopic,
  getProfile,
  getSubscription,
  listActivePlanItems,
  listExams,
  listQuestionLogs,
  listReviews,
  listSubjects,
  listTopics,
  saveProfile,
  trackProductEvent,
  updateExam,
  updateSubject,
  updateTopic,
} from '../lib/academic'
import {
  buildAccountExport,
  downloadJsonExport,
  requestAccountDeletion,
} from '../lib/account'
import { todayIso, addDaysLocal as addDays } from '../lib/date'
import { getCohortGuidance } from '../lib/cohort'
import { buildWeeklyPlan } from '../lib/planner'
import { importLegacyBackup } from '../lib/legacyImport'
import {
  parseLegacyBackupText,
  type LegacyImportPreview,
} from '../lib/legacy'
import { normalizePlan } from '../lib/plans'
import { rankPriorities } from '../lib/priority'
import type {
  Exam,
  Profile,
  QuestionLog,
  Review,
  StudyPlanItem,
  Subject,
  Subscription,
  Topic,
} from '../types/domain'

type Props = {
  user: User
  onSignOut: () => Promise<void>
}

export default function Dashboard({ user, onSignOut }: Props) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [exams, setExams] = useState<Exam[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [questionLogs, setQuestionLogs] = useState<QuestionLog[]>([])
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [planItems, setPlanItems] = useState<StudyPlanItem[]>([])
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

  const [topicSubjectId, setTopicSubjectId] = useState('')
  const [topicName, setTopicName] = useState('')
  const [topicDifficulty, setTopicDifficulty] = useState('3')
  const [topicMastery, setTopicMastery] = useState('2')

  const [reviewTopicId, setReviewTopicId] = useState('')
  const [reviewDate, setReviewDate] = useState(todayIso())

  const [questionSubjectId, setQuestionSubjectId] = useState('')
  const [questionTopicId, setQuestionTopicId] = useState('')
  const [questionTotal, setQuestionTotal] = useState('20')
  const [questionCorrect, setQuestionCorrect] = useState('')
  const [questionDate, setQuestionDate] = useState(todayIso())

  const [legacyPreview, setLegacyPreview] =
    useState<LegacyImportPreview | null>(null)
  const [legacyFileName, setLegacyFileName] = useState('')
  const [legacyBusy, setLegacyBusy] = useState(false)

  async function reload() {
    const [
      nextProfile,
      nextSubjects,
      nextTopics,
      nextExams,
      nextReviews,
      nextQuestionLogs,
      nextSubscription,
      nextPlanItems,
    ] = await Promise.all([
      getProfile(user.id),
      listSubjects(user.id),
      listTopics(user.id),
      listExams(user.id),
      listReviews(user.id),
      listQuestionLogs(user.id),
      getSubscription(user.id),
      listActivePlanItems(user.id),
    ])

    setProfile(nextProfile)
    setSubjects(nextSubjects)
    setTopics(nextTopics)
    setExams(nextExams)
    setReviews(nextReviews)
    setQuestionLogs(nextQuestionLogs)
    setSubscription(nextSubscription)
    setPlanItems(nextPlanItems)

    setDisplayName(nextProfile?.display_name ?? '')
    setInstitution(nextProfile?.institution ?? '')
    setSemester(nextProfile?.semester?.toString() ?? '')

    const firstSubject = nextSubjects[0]
    const firstTopic = nextTopics[0]

    if (!examSubjectId && firstSubject) setExamSubjectId(firstSubject.id)
    if (!topicSubjectId && firstSubject) setTopicSubjectId(firstSubject.id)
    if (!reviewTopicId && firstTopic) setReviewTopicId(firstTopic.id)
    if (!questionSubjectId && firstSubject) setQuestionSubjectId(firstSubject.id)
    if (!questionTopicId && firstTopic) setQuestionTopicId(firstTopic.id)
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

  const topicById = useMemo(
    () => new Map(topics.map((topic) => [topic.id, topic])),
    [topics],
  )

  const topicsBySubject = useMemo(() => {
    const map = new Map<string, Topic[]>()

    for (const topic of topics) {
      const list = map.get(topic.subject_id) ?? []
      list.push(topic)
      map.set(topic.subject_id, list)
    }

    return map
  }, [topics])

  const nextExamBySubject = useMemo(() => {
    const map = new Map<string, Exam>()
    const today = todayIso()

    for (const exam of exams) {
      if (exam.exam_date < today) continue
      if (!map.has(exam.subject_id)) map.set(exam.subject_id, exam)
    }

    return map
  }, [exams])

  const overdueReviewsBySubject = useMemo(() => {
    const map = new Map<string, number>()
    const today = todayIso()

    for (const review of reviews) {
      if (review.status !== 'pending' || review.due_on > today) continue
      const topic = topicById.get(review.topic_id)
      if (!topic) continue
      map.set(topic.subject_id, (map.get(topic.subject_id) ?? 0) + 1)
    }

    return map
  }, [reviews, topicById])

  const questionStatsBySubject = useMemo(() => {
    const map = new Map<string, { total: number; correct: number; rate: number }>()

    for (const log of questionLogs) {
      const current = map.get(log.subject_id) ?? { total: 0, correct: 0, rate: 0 }
      current.total += log.total
      current.correct += log.correct
      current.rate = current.total
        ? (current.correct / current.total) * 100
        : 0
      map.set(log.subject_id, current)
    }

    return map
  }, [questionLogs])

  const questionStatsByTopic = useMemo(() => {
    const map = new Map<string, { total: number; correct: number; rate: number }>()

    for (const log of questionLogs) {
      if (!log.topic_id) continue
      const current = map.get(log.topic_id) ?? { total: 0, correct: 0, rate: 0 }
      current.total += log.total
      current.correct += log.correct
      current.rate = current.total
        ? (current.correct / current.total) * 100
        : 0
      map.set(log.topic_id, current)
    }

    return map
  }, [questionLogs])

  const priorities = useMemo(
    () =>
      rankPriorities(
        subjects.map((subject) => ({
          subject,
          exam: nextExamBySubject.get(subject.id),
          topics: topicsBySubject.get(subject.id) ?? [],
          overdueReviews: overdueReviewsBySubject.get(subject.id) ?? 0,
          questionAccuracy:
            questionStatsBySubject.get(subject.id)?.rate ?? null,
        })),
      ),
    [
      subjects,
      nextExamBySubject,
      topicsBySubject,
      overdueReviewsBySubject,
      questionStatsBySubject,
    ],
  )

  const topRecommendation = useMemo(() => {
    const top = priorities[0]
    if (!top) return null

    const candidateTopics = (topicsBySubject.get(top.subjectId) ?? [])
      .filter((topic) => topic.status !== 'done' && topic.status !== 'archived')
      .sort((a, b) => {
        const aRate = questionStatsByTopic.get(a.id)?.rate ?? null
        const bRate = questionStatsByTopic.get(b.id)?.rate ?? null

        if (aRate !== null || bRate !== null) {
          const aWeak = aRate === null ? 50 : 100 - aRate
          const bWeak = bRate === null ? 50 : 100 - bRate
          if (aWeak !== bWeak) return bWeak - aWeak
        }

        if (a.mastery !== b.mastery) return a.mastery - b.mastery
        return b.difficulty - a.difficulty
      })

    return {
      priority: top,
      topic: candidateTopics[0] ?? null,
    }
  }, [priorities, topicsBySubject, questionStatsByTopic])

  const todayPlan = useMemo(
    () => planItems.filter((item) => item.scheduled_for === todayIso()),
    [planItems],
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
      void trackProductEvent(user.id, 'onboarding_profile_saved', {
        semester: saved.semester ?? 0,
      })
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
      if (!topicSubjectId) setTopicSubjectId(created.id)
      void trackProductEvent(user.id, 'subject_created', {
        priority_weight: created.priority_weight,
      })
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
      void trackProductEvent(user.id, 'exam_created')
      setNotice('Avaliação adicionada.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível adicionar.')
    }
  }

  async function submitTopic(event: FormEvent) {
    event.preventDefault()
    if (!topicSubjectId || !topicName.trim()) return

    try {
      const created = await createTopic(
        user.id,
        topicSubjectId,
        topicName,
        Number(topicDifficulty),
        Number(topicMastery),
      )

      setTopics((current) => [...current, created])
      setTopicName('')
      if (!reviewTopicId) setReviewTopicId(created.id)
      void trackProductEvent(user.id, 'topic_created', {
        difficulty: created.difficulty,
        mastery: created.mastery,
      })
      setNotice('Assunto adicionado ao motor de prioridade.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível adicionar.')
    }
  }

  async function submitReview(event: FormEvent) {
    event.preventDefault()
    if (!reviewTopicId || !reviewDate) return

    try {
      const created = await createReview(
        user.id,
        reviewTopicId,
        reviewDate,
      )

      setReviews((current) =>
        [...current, created].sort((a, b) => a.due_on.localeCompare(b.due_on)),
      )
      void trackProductEvent(user.id, 'review_scheduled')
      setNotice('Revisão programada.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível programar.')
    }
  }

  async function markReviewDone(reviewId: string) {
    try {
      const updated = await completeReview(user.id, reviewId)
      setReviews((current) =>
        current.map((review) => review.id === reviewId ? updated : review),
      )
      void trackProductEvent(user.id, 'review_completed')
      setNotice('Revisão concluída.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível concluir.')
    }
  }

  async function finishPlanItem(itemId: string) {
    try {
      const updated = await completePlanItem(user.id, itemId)
      setPlanItems((current) =>
        current.map((item) => item.id === itemId ? updated : item),
      )
      void trackProductEvent(user.id, 'study_plan_item_completed', {
        item_id: itemId,
      })
      setNotice('Tarefa concluída. O progresso de hoje foi atualizado.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Não foi possível concluir a tarefa.',
      )
    }
  }

  async function submitQuestionLog(event: FormEvent) {
    event.preventDefault()

    const total = Number(questionTotal)
    const correct = Number(questionCorrect)

    if (!questionSubjectId || !questionDate || !Number.isInteger(total) || total <= 0) {
      setNotice('Informe disciplina, data e um total válido de questões.')
      return
    }

    if (!Number.isInteger(correct) || correct < 0 || correct > total) {
      setNotice('Os acertos precisam estar entre 0 e o total de questões.')
      return
    }

    try {
      const created = await createQuestionLog(
        user.id,
        questionSubjectId,
        questionTopicId || null,
        questionDate,
        total,
        correct,
      )

      setQuestionLogs((current) => [created, ...current])
      setQuestionCorrect('')
      void trackProductEvent(user.id, 'question_session_logged', {
        total,
        correct,
      })
      setNotice('Sessão de questões registrada.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Não foi possível registrar a sessão.',
      )
    }
  }

  async function removeQuestionLog(id: string) {
    if (!window.confirm('Excluir esta sessão de questões?')) return

    try {
      await deleteQuestionLog(user.id, id)
      setQuestionLogs((current) => current.filter((item) => item.id !== id))
      setNotice('Sessão de questões excluída.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao excluir.')
    }
  }

  async function editSubjectQuick(subject: Subject) {
    const name = window.prompt('Nome da disciplina:', subject.name)
    if (name === null) return

    const weightRaw = window.prompt(
      'Peso/prioridade da disciplina (1–10):',
      String(subject.priority_weight),
    )
    if (weightRaw === null) return

    const weight = Number(weightRaw)
    if (!name.trim() || !Number.isInteger(weight) || weight < 1 || weight > 10) {
      setNotice('Nome ou peso inválido.')
      return
    }

    try {
      const updated = await updateSubject(user.id, subject.id, {
        name,
        priority_weight: weight,
      })
      setSubjects((current) =>
        current.map((item) => item.id === subject.id ? updated : item),
      )
      setNotice('Disciplina atualizada.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao editar.')
    }
  }

  async function removeSubject(subject: Subject) {
    const ok = window.confirm(
      `Excluir "${subject.name}"? Isso também apaga assuntos, provas, revisões e sessões vinculadas.`,
    )
    if (!ok) return

    try {
      await deleteSubject(user.id, subject.id)
      await reload()
      setNotice('Disciplina e dados vinculados excluídos.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao excluir.')
    }
  }

  async function editExamQuick(exam: Exam) {
    const title = window.prompt('Nome da avaliação:', exam.title)
    if (title === null) return
    const examDateValue = window.prompt(
      'Data da avaliação (AAAA-MM-DD):',
      exam.exam_date,
    )
    if (examDateValue === null) return

    if (!title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(examDateValue)) {
      setNotice('Título ou data inválida.')
      return
    }

    try {
      const updated = await updateExam(user.id, exam.id, {
        title,
        exam_date: examDateValue,
      })
      setExams((current) =>
        current
          .map((item) => item.id === exam.id ? updated : item)
          .sort((a, b) => a.exam_date.localeCompare(b.exam_date)),
      )
      setNotice('Avaliação atualizada.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao editar.')
    }
  }

  async function removeExam(exam: Exam) {
    if (!window.confirm(`Excluir a avaliação "${exam.title}"?`)) return

    try {
      await deleteExam(user.id, exam.id)
      setExams((current) => current.filter((item) => item.id !== exam.id))
      setNotice('Avaliação excluída.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao excluir.')
    }
  }

  async function editTopicQuick(topic: Topic) {
    const name = window.prompt('Nome do assunto:', topic.name)
    if (name === null) return

    const difficultyRaw = window.prompt(
      'Dificuldade (1–5):',
      String(topic.difficulty),
    )
    if (difficultyRaw === null) return

    const masteryRaw = window.prompt(
      'Domínio atual (1–5):',
      String(topic.mastery),
    )
    if (masteryRaw === null) return

    const difficulty = Number(difficultyRaw)
    const mastery = Number(masteryRaw)

    if (
      !name.trim() ||
      !Number.isInteger(difficulty) ||
      difficulty < 1 ||
      difficulty > 5 ||
      !Number.isInteger(mastery) ||
      mastery < 1 ||
      mastery > 5
    ) {
      setNotice('Dados do assunto inválidos.')
      return
    }

    try {
      const updated = await updateTopic(user.id, topic.id, {
        name,
        difficulty,
        mastery,
        status: topic.status,
      })
      setTopics((current) =>
        current.map((item) => item.id === topic.id ? updated : item),
      )
      setNotice('Assunto atualizado.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao editar.')
    }
  }

  async function toggleTopicDone(topic: Topic) {
    try {
      const updated = await updateTopic(user.id, topic.id, {
        name: topic.name,
        difficulty: topic.difficulty,
        mastery: topic.mastery,
        status: topic.status === 'done' ? 'pending' : 'done',
      })

      setTopics((current) =>
        current.map((item) => item.id === topic.id ? updated : item),
      )

      void trackProductEvent(
        user.id,
        updated.status === 'done' ? 'topic_completed' : 'topic_reopened',
      )
      setNotice(
        updated.status === 'done'
          ? 'Assunto marcado como concluído.'
          : 'Assunto reaberto.',
      )
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao atualizar.')
    }
  }

  async function removeTopic(topic: Topic) {
    const ok = window.confirm(
      `Excluir "${topic.name}"? Revisões e sessões vinculadas também serão removidas.`,
    )
    if (!ok) return

    try {
      await deleteTopic(user.id, topic.id)
      await reload()
      setNotice('Assunto e dados vinculados excluídos.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao excluir.')
    }
  }

  async function removeReview(review: Review) {
    if (!window.confirm('Excluir esta revisão?')) return

    try {
      await deleteReview(user.id, review.id)
      setReviews((current) => current.filter((item) => item.id !== review.id))
      setNotice('Revisão excluída.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Falha ao excluir.')
    }
  }

  async function previewLegacyFile(file: File | null) {
    setLegacyPreview(null)
    setLegacyFileName('')

    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setNotice('O backup excede o limite de 5 MB.')
      return
    }

    try {
      const text = await file.text()
      const preview = parseLegacyBackupText(text)
      setLegacyPreview(preview)
      setLegacyFileName(file.name)
      setNotice('Backup reconhecido. Revise a prévia antes de importar.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Não foi possível reconhecer o backup.',
      )
    }
  }

  async function runLegacyImport() {
    if (!legacyPreview) return

    setLegacyBusy(true)
    setNotice('Importando backup legado…')

    try {
      const result = await importLegacyBackup(user.id, legacyPreview)
      await reload()
      setLegacyPreview(null)
      setLegacyFileName('')
      void trackProductEvent(user.id, 'legacy_backup_imported', {
        subjects: result.subjectsCreated,
        topics: result.topicsCreated,
        reviews: result.reviewsCreated,
        questions: result.questionsCreated,
      })
      setNotice(
        `Importação concluída: ${result.subjectsCreated} disciplinas, ${result.topicsCreated} assuntos, ${result.reviewsCreated} revisões e ${result.questionsCreated} sessões de questões criadas.`,
      )
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'A importação não pôde ser concluída.',
      )
    } finally {
      setLegacyBusy(false)
    }
  }

  async function exportAccountData() {
    try {
      const payload = await buildAccountExport(user.id)
      downloadJsonExport(payload)
      void trackProductEvent(user.id, 'account_exported')
      setNotice('Exportação criada no seu dispositivo.')
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'Não foi possível exportar os dados.',
      )
    }
  }

  async function deleteMyAccount() {
    const first = window.confirm(
      'Excluir sua conta MEDCID? Seus dados acadêmicos vinculados serão removidos. Esta ação não pode ser desfeita.',
    )
    if (!first) return

    const typed = window.prompt('Para confirmar, digite EXCLUIR')
    if (typed !== 'EXCLUIR') {
      setNotice('Exclusão cancelada.')
      return
    }

    try {
      await requestAccountDeletion()
      await onSignOut()
    } catch (error) {
      setNotice(
        error instanceof Error
          ? error.message
          : 'A exclusão não pôde ser concluída.',
      )
    }
  }

  async function generatePlan() {
    if (!subjects.length) {
      setNotice('Cadastre pelo menos uma disciplina.')
      return
    }

    try {
      const start = todayIso()
      const drafts = buildWeeklyPlan({
        subjects,
        exams,
        topics,
        reviews,
        questionLogs,
        startDate: start,
        dailyMinutes: 90,
      })

      if (!drafts.length) {
        setNotice('Não há dados suficientes para gerar o plano.')
        return
      }

      const result = await createStudyPlan(
        user.id,
        start,
        addDays(start, 6),
        drafts,
      )

      setPlanItems(result.items)
      void trackProductEvent(user.id, 'study_plan_generated', {
        items: result.items.length,
      })
      setNotice('Plano de 7 dias gerado pelo motor MEDCID.')
    } catch (error) {
      setNotice(error instanceof Error ? error.message : 'Não foi possível gerar o plano.')
    }
  }

  if (loading) {
    return <main className="shell">Carregando seu semestre…</main>
  }

  const needsOnboarding =
    !profile?.semester || !profile?.institution || subjects.length === 0
  const cohortGuidance = getCohortGuidance(semester ? Number(semester) : profile?.semester)

  const pendingReviews = reviews.filter((review) => review.status === 'pending')
  const dueReviews = pendingReviews.filter((review) => review.due_on <= todayIso())
  const plan = normalizePlan(subscription?.plan)
  const totalQuestionsSolved = questionLogs.reduce(
    (sum, log) => sum + log.total,
    0,
  )

  const questionPerformance = [...questionStatsByTopic.entries()]
    .map(([topicId, stats]) => ({
      topic: topicById.get(topicId) ?? null,
      ...stats,
    }))
    .filter((item) => item.topic)
    .sort((a, b) => a.rate - b.rate)

  return (
    <main className="app-shell">
      <header className="topbar">
        <div>
          <span className="eyebrow">MEDCID</span>
          <strong>{profile?.display_name || user.email}</strong>
        </div>
        <div className="topbar-actions">
          <span className={`plan-badge ${plan}`}>
            {plan === 'pro' ? 'PRO' : 'FREE · BETA'}
          </span>
          <button className="secondary compact" onClick={onSignOut}>Sair</button>
        </div>
      </header>

      {notice && <div className="notice">{notice}</div>}

      <section className="today-panel">
        <div>
          <span className="eyebrow">HOJE</span>
          <h1>
            {topRecommendation?.topic?.name ||
              topRecommendation?.priority.subjectName ||
              'Defina sua primeira prioridade.'}
          </h1>

          {topRecommendation ? (
            <>
              <p>
                <strong>{topRecommendation.priority.subjectName}</strong>
                {' · '}
                {topRecommendation.priority.reason.join(' · ')}
              </p>
              <div className="today-score">
                prioridade {topRecommendation.priority.score}/100
              </div>
            </>
          ) : (
            <p>
              Cadastre disciplina, prova e assunto para o MEDCID decidir o que
              merece sua atenção agora.
            </p>
          )}
        </div>

        <div className="priority-list">
          {todayPlan.length > 0 ? (
            todayPlan.map((item) => {
              const topic = item.topic_id ? topicById.get(item.topic_id) : null
              const subject = subjects.find((s) => s.id === item.subject_id)

              return (
                <article className={`priority-card ${item.status === 'completed' ? 'done' : ''}`} key={item.id}>
                  <span className="priority-rank">{item.kind.toUpperCase()}</span>
                  <div>
                    <strong>{topic?.name || subject?.name || 'Estudo'}</strong>
                    <p>{item.minutes} min · {item.status}</p>
                  </div>
                  {item.status === 'completed' ? (
                    <b>✓</b>
                  ) : (
                    <button
                      type="button"
                      className="secondary compact"
                      onClick={() => finishPlanItem(item.id)}
                    >
                      Concluir
                    </button>
                  )}
                </article>
              )
            })
          ) : (
            priorities.slice(0, 3).map((item, index) => (
              <article className="priority-card" key={item.subjectId}>
                <span className="priority-rank">0{index + 1}</span>
                <div>
                  <strong>{item.subjectName}</strong>
                  <p>{item.reason.join(' · ')}</p>
                </div>
                <b>{item.score}</b>
              </article>
            ))
          )}

          {!priorities.length && (
            <div className="empty-state">
              Cadastre sua primeira disciplina para o MEDCID começar a priorizar.
            </div>
          )}

          <button type="button" onClick={generatePlan}>
            Gerar plano de 7 dias
          </button>
        </div>
      </section>

      <section className="metrics-strip">
        <div><strong>{subjects.length}</strong><span>disciplinas</span></div>
        <div><strong>{topics.length}</strong><span>assuntos</span></div>
        <div><strong>{exams.length}</strong><span>avaliações</span></div>
        <div><strong>{dueReviews.length}</strong><span>revisões vencidas</span></div>
        <div><strong>{totalQuestionsSolved}</strong><span>questões resolvidas</span></div>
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
          {cohortGuidance && (
            <p className="message">
              <strong>{cohortGuidance.label}</strong> · {cohortGuidance.onboarding}
            </p>
          )}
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

          <div className="managed-list">
            {subjects.map((subject) => (
              <div className="managed-row" key={subject.id}>
                <span>
                  <strong>{subject.name}</strong>
                  <small>peso {subject.priority_weight}/10</small>
                </span>
                <div className="row-actions">
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => editSubjectQuick(subject)}
                  >
                    Editar
                  </button>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => removeSubject(subject)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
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

          <div className="managed-list">
            {exams.slice(0, 8).map((exam) => {
              const subject = subjects.find((item) => item.id === exam.subject_id)

              return (
                <div className="managed-row" key={exam.id}>
                  <span>
                    <strong>{exam.title}</strong>
                    <small>{subject?.name} · {exam.exam_date}</small>
                  </span>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => editExamQuick(exam)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => removeExam(exam)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">04 · ASSUNTOS</span>
            <h2>Dificuldade e domínio</h2>
          </div>

          <form className="stack-form" onSubmit={submitTopic}>
            <select
              value={topicSubjectId}
              onChange={(event) => setTopicSubjectId(event.target.value)}
              required
            >
              <option value="">Selecione uma disciplina</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>{subject.name}</option>
              ))}
            </select>

            <input
              value={topicName}
              onChange={(event) => setTopicName(event.target.value)}
              placeholder="Vasculites"
              required
            />

            <div className="rating-grid">
              <label>
                Dificuldade
                <select
                  value={topicDifficulty}
                  onChange={(event) => setTopicDifficulty(event.target.value)}
                >
                  {[1,2,3,4,5].map((value) => (
                    <option key={value} value={value}>{value}/5</option>
                  ))}
                </select>
              </label>

              <label>
                Domínio atual
                <select
                  value={topicMastery}
                  onChange={(event) => setTopicMastery(event.target.value)}
                >
                  {[1,2,3,4,5].map((value) => (
                    <option key={value} value={value}>{value}/5</option>
                  ))}
                </select>
              </label>
            </div>

            <button type="submit" disabled={!subjects.length}>
              Adicionar assunto
            </button>
          </form>

          <div className="topic-list">
            {topics.slice(-6).map((topic) => {
              const subject = subjects.find((item) => item.id === topic.subject_id)
              return (
                <div className={`topic-row ${topic.status === 'done' ? 'done' : ''}`} key={topic.id}>
                  <div>
                    <strong>{topic.name}</strong>
                    <span>{subject?.name} · D{topic.difficulty} · domínio {topic.mastery}</span>
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => toggleTopicDone(topic)}
                    >
                      {topic.status === 'done' ? 'Reabrir' : 'Concluir'}
                    </button>
                    <button
                      type="button"
                      className="ghost-button"
                      onClick={() => editTopicQuick(topic)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => removeTopic(topic)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">05 · REVISÕES</span>
            <h2>Não dependa da memória</h2>
          </div>

          <form className="stack-form" onSubmit={submitReview}>
            <select
              value={reviewTopicId}
              onChange={(event) => setReviewTopicId(event.target.value)}
              required
            >
              <option value="">Selecione um assunto</option>
              {topics.map((topic) => (
                <option key={topic.id} value={topic.id}>{topic.name}</option>
              ))}
            </select>

            <input
              type="date"
              value={reviewDate}
              onChange={(event) => setReviewDate(event.target.value)}
              required
            />

            <button type="submit" disabled={!topics.length}>
              Programar revisão
            </button>
          </form>

          <div className="review-list">
            {pendingReviews.slice(0, 6).map((review) => {
              const topic = topicById.get(review.topic_id)
              const overdue = review.due_on < todayIso()

              return (
                <div className={`review-row ${overdue ? 'overdue' : ''}`} key={review.id}>
                  <div>
                    <strong>{topic?.name || 'Assunto'}</strong>
                    <span>{review.due_on}</span>
                  </div>
                  <div className="row-actions">
                    <button
                      type="button"
                      className="secondary compact"
                      onClick={() => markReviewDone(review.id)}
                    >
                      Concluir
                    </button>
                    <button
                      type="button"
                      className="danger-button"
                      onClick={() => removeReview(review)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">06 · QUESTÕES</span>
            <h2>Transforme desempenho em prioridade</h2>
          </div>

          <form className="stack-form" onSubmit={submitQuestionLog}>
            <select
              value={questionSubjectId}
              onChange={(event) => {
                const subjectId = event.target.value
                setQuestionSubjectId(subjectId)
                const firstTopic = topics.find(
                  (topic) => topic.subject_id === subjectId,
                )
                setQuestionTopicId(firstTopic?.id ?? '')
              }}
              required
            >
              <option value="">Selecione uma disciplina</option>
              {subjects.map((subject) => (
                <option key={subject.id} value={subject.id}>
                  {subject.name}
                </option>
              ))}
            </select>

            <select
              value={questionTopicId}
              onChange={(event) => setQuestionTopicId(event.target.value)}
            >
              <option value="">Sem assunto específico</option>
              {topics
                .filter((topic) => topic.subject_id === questionSubjectId)
                .map((topic) => (
                  <option key={topic.id} value={topic.id}>
                    {topic.name}
                  </option>
                ))}
            </select>

            <div className="rating-grid">
              <label>
                Total
                <input
                  type="number"
                  min="1"
                  max="10000"
                  value={questionTotal}
                  onChange={(event) => setQuestionTotal(event.target.value)}
                  required
                />
              </label>

              <label>
                Acertos
                <input
                  type="number"
                  min="0"
                  max={questionTotal || undefined}
                  value={questionCorrect}
                  onChange={(event) => setQuestionCorrect(event.target.value)}
                  required
                />
              </label>
            </div>

            <input
              type="date"
              value={questionDate}
              onChange={(event) => setQuestionDate(event.target.value)}
              required
            />

            <button type="submit" disabled={!subjects.length}>
              Registrar sessão
            </button>
          </form>

          <div className="performance-list">
            {questionPerformance.slice(0, 5).map(({ topic, total, correct, rate }) => (
              <div className="performance-row" key={topic!.id}>
                <div>
                  <strong>{topic!.name}</strong>
                  <span>{correct}/{total} acertos</span>
                </div>
                <div className="accuracy">
                  <span style={{ width: `${Math.round(rate)}%` }} />
                </div>
                <b>{Math.round(rate)}%</b>
              </div>
            ))}
          </div>

          <div className="managed-list">
            {questionLogs.slice(0, 5).map((log) => {
              const subject = subjects.find((item) => item.id === log.subject_id)
              const topic = log.topic_id ? topicById.get(log.topic_id) : null
              const rate = Math.round((log.correct / log.total) * 100)

              return (
                <div className="managed-row" key={log.id}>
                  <span>
                    <strong>{topic?.name || subject?.name || 'Questões'}</strong>
                    <small>
                      {log.correct}/{log.total} · {rate}% · {log.occurred_on}
                    </small>
                  </span>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={() => removeQuestionLog(log.id)}
                  >
                    Excluir
                  </button>
                </div>
              )
            })}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">07 · MOTOR</span>
            <h2>Como a prioridade é calculada</h2>
          </div>
          <p>
            Cada disciplina recebe uma nota dinâmica. Quanto mais próxima a prova,
            maior a dificuldade, menor o domínio, maior o volume pendente e mais
            revisões atrasadas, maior a prioridade.
          </p>
          <div className="formula">
            urgência + peso + pendências + dificuldade + domínio + revisões
          </div>

          <div className="engine-list">
            {priorities.slice(0, 5).map((item) => (
              <div key={item.subjectId}>
                <span>{item.subjectName}</span>
                <strong>{item.score}/100</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">08 · PLANO</span>
            <h2>MEDCID {plan === 'pro' ? 'Pro' : 'Free'}</h2>
          </div>

          <p>
            Durante o beta, o núcleo adaptativo permanece liberado para todos.
            O Pro já está modelado para recursos avançados, mas a cobrança só
            deve entrar depois de validarmos retenção.
          </p>

          <div className="plan-feature-list">
            <div><span>Sincronização em nuvem</span><strong>✓</strong></div>
            <div><span>Plano adaptativo</span><strong>✓ beta</strong></div>
            <div>
              <span>Analytics avançado</span>
              <strong>{plan === 'pro' ? '✓' : 'Pro'}</strong>
            </div>
            <div>
              <span>IA e automações futuras</span>
              <strong>{plan === 'pro' ? '✓' : 'Pro'}</strong>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">09 · CONTA E DADOS</span>
            <h2>Você controla seus dados</h2>
          </div>

          <p>
            Exporte uma cópia dos principais dados acadêmicos da sua conta ou
            solicite a exclusão autenticada da conta.
          </p>

          <div className="account-actions">
            <button
              type="button"
              className="secondary"
              onClick={exportAccountData}
            >
              Exportar meus dados
            </button>

            <button
              type="button"
              className="danger-button account-danger"
              onClick={deleteMyAccount}
            >
              Excluir minha conta
            </button>
          </div>

          <small className="account-note">
            A exclusão definitiva exige que a função server-side esteja
            implantada no backend de produção.
          </small>
        </div>

        <div className="panel">
          <div className="panel-heading">
            <span className="eyebrow">10 · MIGRAÇÃO</span>
            <h2>Trazer seu MEDCID antigo</h2>
          </div>

          <p>
            Selecione um backup JSON exportado pelo MEDCID legado. Primeiro
            mostramos uma prévia; nada é gravado antes da sua confirmação.
          </p>

          <label className="file-drop">
            <span>Escolher backup JSON</span>
            <input
              type="file"
              accept="application/json,.json"
              onChange={(event) =>
                previewLegacyFile(event.target.files?.[0] ?? null)
              }
            />
          </label>

          {legacyPreview && (
            <div className="legacy-preview">
              <div className="legacy-summary">
                <strong>{legacyFileName}</strong>
                <span>
                  versão {legacyPreview.sourceVersion ?? 'não informada'}
                </span>
              </div>

              <div className="metrics-strip compact-metrics">
                <div>
                  <strong>{legacyPreview.subjects.length}</strong>
                  <span>disciplinas</span>
                </div>
                <div>
                  <strong>{legacyPreview.topics.length}</strong>
                  <span>assuntos</span>
                </div>
                <div>
                  <strong>{legacyPreview.reviews.length}</strong>
                  <span>revisões</span>
                </div>
                <div>
                  <strong>{legacyPreview.questions.length}</strong>
                  <span>questões</span>
                </div>
              </div>

              {legacyPreview.warnings.length > 0 && (
                <div className="warning-box">
                  <strong>Atenção</strong>
                  <ul>
                    {legacyPreview.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={runLegacyImport}
                disabled={legacyBusy}
              >
                {legacyBusy ? 'Importando…' : 'Confirmar importação'}
              </button>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
