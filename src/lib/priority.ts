import type { PriorityInput, PriorityResult } from '../types/domain'

const DAY_MS = 86_400_000

function dateOnly(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

export function daysUntil(dateIso: string, now = new Date()): number {
  const target = new Date(`${dateIso}T00:00:00`)
  return Math.ceil(
    (dateOnly(target).getTime() - dateOnly(now).getTime()) / DAY_MS,
  )
}

function urgencyScore(days: number | null): number {
  if (days === null) return 3
  if (days < 0) return 0
  if (days === 0) return 45
  if (days <= 2) return 42
  if (days <= 5) return 36
  if (days <= 10) return 30
  if (days <= 20) return 22
  if (days <= 30) return 15
  return 7
}

function weakQuestionScore(accuracy: number | null | undefined): number {
  if (accuracy === null || accuracy === undefined) return 0
  if (accuracy < 50) return 8
  if (accuracy < 60) return 7
  if (accuracy < 70) return 5
  if (accuracy < 80) return 3
  return 0
}

export function calculatePriority(
  input: PriorityInput,
  now = new Date(),
): PriorityResult {
  const days = input.exam ? daysUntil(input.exam.exam_date, now) : null
  const topics = input.topics ?? []
  const activeTopics = topics.filter((topic) => topic.status !== 'archived')

  const pending = activeTopics.filter((topic) => topic.status !== 'done')
  const pendingRatio = activeTopics.length
    ? pending.length / activeTopics.length
    : 0.5

  const averageDifficulty = activeTopics.length
    ? activeTopics.reduce((sum, topic) => sum + topic.difficulty, 0) /
      activeTopics.length
    : 3

  const averageMastery = activeTopics.length
    ? activeTopics.reduce((sum, topic) => sum + topic.mastery, 0) /
      activeTopics.length
    : 3

  const questionAccuracy =
    input.questionAccuracy === null || input.questionAccuracy === undefined
      ? null
      : Math.min(100, Math.max(0, input.questionAccuracy))

  const urgency = urgencyScore(days)
  const importance = Math.min(
    15,
    Math.max(1, input.subject.priority_weight) * 1.5,
  )
  const backlog = Math.round(pendingRatio * 12)
  const difficulty = Math.round(((averageDifficulty - 1) / 4) * 8)
  const lowMastery = Math.round(((5 - averageMastery) / 4) * 8)
  const reviews = Math.min(4, Math.max(0, input.overdueReviews ?? 0))
  const weakQuestions = weakQuestionScore(questionAccuracy)

  const score = Math.round(
    Math.min(
      100,
      urgency +
        importance +
        backlog +
        difficulty +
        lowMastery +
        reviews +
        weakQuestions,
    ),
  )

  const reason: string[] = []

  if (days !== null) {
    if (days < 0) reason.push('avaliação já realizada')
    else if (days === 0) reason.push('avaliação hoje')
    else reason.push(`avaliação em ${days} dia(s)`)
  } else {
    reason.push('sem data de avaliação')
  }

  if (input.subject.priority_weight >= 8) reason.push('disciplina de alto peso')
  if (pendingRatio >= 0.6) reason.push('muitos tópicos pendentes')
  if (averageDifficulty >= 4) reason.push('dificuldade alta')
  if (averageMastery <= 2) reason.push('domínio baixo')
  if ((input.overdueReviews ?? 0) > 0) reason.push('revisões atrasadas')
  if (questionAccuracy !== null && questionAccuracy < 70) {
    reason.push(`questões em ${Math.round(questionAccuracy)}%`)
  }

  return {
    subjectId: input.subject.id,
    subjectName: input.subject.name,
    score,
    reason,
    examDate: input.exam?.exam_date ?? null,
    daysUntilExam: days,
    questionAccuracy,
  }
}

export function rankPriorities(
  inputs: PriorityInput[],
  now = new Date(),
): PriorityResult[] {
  return inputs
    .map((input) => calculatePriority(input, now))
    .sort((a, b) => b.score - a.score)
}
