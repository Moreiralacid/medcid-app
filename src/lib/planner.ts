import { rankPriorities } from './priority'
import { addDaysLocal as addDays } from './date'
import type { Exam, PlannedDraft, QuestionLog, Review, Subject, Topic } from '../types/domain'

type PlannerInput = {
  subjects: Subject[]
  exams: Exam[]
  topics: Topic[]
  reviews: Review[]
  questionLogs?: QuestionLog[]
  startDate: string
  dailyMinutes?: number
}

export function buildWeeklyPlan({
  subjects,
  exams,
  topics,
  reviews,
  questionLogs = [],
  startDate,
  dailyMinutes = 90,
}: PlannerInput): PlannedDraft[] {
  const now = new Date(`${startDate}T12:00:00`)
  const nextExamBySubject = new Map<string, Exam>()

  for (const exam of [...exams].sort((a, b) =>
    a.exam_date.localeCompare(b.exam_date),
  )) {
    if (exam.exam_date < startDate) continue
    if (!nextExamBySubject.has(exam.subject_id)) {
      nextExamBySubject.set(exam.subject_id, exam)
    }
  }

  const topicsBySubject = new Map<string, Topic[]>()
  for (const topic of topics) {
    const list = topicsBySubject.get(topic.subject_id) ?? []
    list.push(topic)
    topicsBySubject.set(topic.subject_id, list)
  }

  const topicById = new Map(topics.map((topic) => [topic.id, topic]))
  const overdueBySubject = new Map<string, number>()

  for (const review of reviews) {
    if (review.status !== 'pending' || review.due_on > startDate) continue
    const topic = topicById.get(review.topic_id)
    if (!topic) continue
    overdueBySubject.set(
      topic.subject_id,
      (overdueBySubject.get(topic.subject_id) ?? 0) + 1,
    )
  }

  const questionStats = new Map<string, { correct: number; total: number }>()
  for (const log of questionLogs) {
    const stats = questionStats.get(log.subject_id) ?? { correct: 0, total: 0 }
    stats.correct += log.correct
    stats.total += log.total
    questionStats.set(log.subject_id, stats)
  }

  const priorities = rankPriorities(
    subjects.map((subject) => ({
      subject,
      exam: nextExamBySubject.get(subject.id),
      topics: topicsBySubject.get(subject.id) ?? [],
      overdueReviews: overdueBySubject.get(subject.id) ?? 0,
      questionAccuracy: questionStats.has(subject.id)
        ? (100 * questionStats.get(subject.id)!.correct) /
          questionStats.get(subject.id)!.total
        : null,
    })),
    now,
  )

  if (!priorities.length) return []

  const subjectById = new Map(subjects.map((subject) => [subject.id, subject]))
  const draft: PlannedDraft[] = []
  const topicCursor = new Map<string, number>()
  const scheduledReviewIds = new Set<string>()

  for (let day = 0; day < 7; day += 1) {
    const scheduledFor = addDays(startDate, day)
    let remaining = dailyMinutes

    const dueReviews = reviews
      .filter(
        (review) =>
          review.status === 'pending' &&
          review.due_on <= scheduledFor &&
          !scheduledReviewIds.has(review.id),
      )
      .slice(0, 2)

    for (const review of dueReviews) {
      if (remaining < 15) break
      const topic = topicById.get(review.topic_id)
      if (!topic) continue

      draft.push({
        subjectId: topic.subject_id,
        topicId: topic.id,
        scheduledFor,
        kind: 'review',
        minutes: 15,
        rationale: 'revisão pendente',
      })
      scheduledReviewIds.add(review.id)
      remaining -= 15
    }

    if (remaining < 25) continue

    const topCount = Math.min(priorities.length, 3)
    const priority = priorities[day % topCount]
    const subject = subjectById.get(priority.subjectId)
    if (!subject) continue

    const subjectTopics = (topicsBySubject.get(subject.id) ?? [])
      .filter((topic) => topic.status !== 'done' && topic.status !== 'archived')
      .sort((a, b) => {
        if (a.mastery !== b.mastery) return a.mastery - b.mastery
        return b.difficulty - a.difficulty
      })

    const cursor = topicCursor.get(subject.id) ?? 0
    const topic = subjectTopics.length
      ? subjectTopics[cursor % subjectTopics.length]
      : null

    if (topic) topicCursor.set(subject.id, cursor + 1)

    const theoryMinutes = Math.min(45, remaining)
    draft.push({
      subjectId: subject.id,
      topicId: topic?.id ?? null,
      scheduledFor,
      kind: 'theory',
      minutes: theoryMinutes,
      rationale: priority.reason.join(' · '),
    })
    remaining -= theoryMinutes

    if (remaining >= 20) {
      draft.push({
        subjectId: subject.id,
        topicId: topic?.id ?? null,
        scheduledFor,
        kind: 'questions',
        minutes: Math.min(30, remaining),
        rationale: 'consolidar o estudo com questões',
      })
    }
  }

  return draft
}
