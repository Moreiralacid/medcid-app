import type { Review, Topic } from '../types/domain'

type UnknownRecord = Record<string, unknown>

type LegacySubjectInput = {
  name?: unknown
  weight?: unknown
  topics?: unknown
}

type LegacyTopicInput = {
  name?: unknown
  difficulty?: unknown
  done?: unknown
}

type LegacyReviewItemInput = {
  date?: unknown
  done?: unknown
  completedAt?: unknown
}

type LegacyReviewInput = {
  subject?: unknown
  topic?: unknown
  items?: unknown
}

type LegacyQuestionInput = {
  subject?: unknown
  topic?: unknown
  total?: unknown
  correct?: unknown
  date?: unknown
}

export type LegacySubject = {
  name: string
  priorityWeight: number
}

export type LegacyTopic = {
  subjectName: string
  name: string
  difficulty: number
  mastery: number
  status: Topic['status']
}

export type LegacyReview = {
  subjectName: string
  topicName: string
  dueOn: string
  status: Review['status']
  completedAt: string | null
}

export type LegacyQuestion = {
  subjectName: string
  topicName: string
  total: number
  correct: number
  occurredOn: string
}

export type LegacyImportPreview = {
  subjects: LegacySubject[]
  topics: LegacyTopic[]
  reviews: LegacyReview[]
  questions: LegacyQuestion[]
  warnings: string[]
  sourceVersion: number | null
  exportedAt: string | null
}

function asRecord(value: unknown): UnknownRecord | null {
  return value !== null && typeof value === 'object'
    ? (value as UnknownRecord)
    : null
}

function asArray(value: unknown): unknown[] {
  return Array.isArray(value) ? value : []
}

function cleanText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function parseWeight(value: unknown): number {
  const number = Number(value)
  return Number.isFinite(number) ? clamp(Math.round(number), 1, 10) : 5
}

function parseDifficulty(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return clamp(Math.round(value), 1, 5)
  }

  const normalized = cleanText(value).toLocaleLowerCase('pt-BR')

  if (normalized.includes('dif')) return 5
  if (normalized.includes('méd') || normalized.includes('med')) return 3
  if (normalized.includes('fác') || normalized.includes('fac')) return 2

  return 3
}

function validIsoDate(value: unknown): string | null {
  const text = cleanText(value)
  return /^\d{4}-\d{2}-\d{2}$/.test(text) ? text : null
}

function validIsoDateTime(value: unknown): string | null {
  const text = cleanText(value)
  if (!text) return null

  const date = new Date(text)
  return Number.isNaN(date.getTime()) ? null : date.toISOString()
}

function key(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('pt-BR')
}

export function parseLegacyBackup(input: unknown): LegacyImportPreview {
  const root = asRecord(input)
  if (!root) throw new Error('O arquivo não contém um objeto JSON válido.')

  const warnings: string[] = []
  const subjects: LegacySubject[] = []
  const topics: LegacyTopic[] = []
  const reviews: LegacyReview[] = []
  const questions: LegacyQuestion[] = []

  const rawSubjects = asArray(root.subjects)

  if (!rawSubjects.length) {
    throw new Error('Backup sem disciplinas reconhecíveis.')
  }

  const seenSubjects = new Set<string>()
  const seenTopics = new Set<string>()

  for (const rawSubject of rawSubjects) {
    const subject = asRecord(rawSubject) as LegacySubjectInput | null
    if (!subject) continue

    const name = cleanText(subject.name)
    if (!name) {
      warnings.push('Uma disciplina sem nome foi ignorada.')
      continue
    }

    const subjectKey = key(name)

    if (!seenSubjects.has(subjectKey)) {
      subjects.push({
        name,
        priorityWeight: parseWeight(subject.weight),
      })
      seenSubjects.add(subjectKey)
    }

    for (const rawTopic of asArray(subject.topics)) {
      const topic = asRecord(rawTopic) as LegacyTopicInput | null
      if (!topic) continue

      const topicName = cleanText(topic.name)
      if (!topicName) {
        warnings.push(`Um assunto sem nome em ${name} foi ignorado.`)
        continue
      }

      const topicKey = `${subjectKey}|${key(topicName)}`
      if (seenTopics.has(topicKey)) continue

      topics.push({
        subjectName: name,
        name: topicName,
        difficulty: parseDifficulty(topic.difficulty),
        // O MEDCID legado não tinha escala numérica de domínio.
        // Usamos valor neutro e preservamos conclusão no campo status.
        mastery: 3,
        status: topic.done === true ? 'done' : 'pending',
      })
      seenTopics.add(topicKey)
    }
  }

  const knownTopicKeys = new Set(
    topics.map((topic) => `${key(topic.subjectName)}|${key(topic.name)}`),
  )

  for (const rawReview of asArray(root.reviews)) {
    const review = asRecord(rawReview) as LegacyReviewInput | null
    if (!review) continue

    const subjectName = cleanText(review.subject)
    const topicName = cleanText(review.topic)
    const topicKey = `${key(subjectName)}|${key(topicName)}`

    if (!subjectName || !topicName || !knownTopicKeys.has(topicKey)) {
      warnings.push(
        'Uma revisão sem correspondência exata com disciplina/assunto foi ignorada.',
      )
      continue
    }

    for (const rawItem of asArray(review.items)) {
      const item = asRecord(rawItem) as LegacyReviewItemInput | null
      if (!item) continue

      const dueOn = validIsoDate(item.date)
      if (!dueOn) continue

      reviews.push({
        subjectName,
        topicName,
        dueOn,
        status: item.done === true ? 'completed' : 'pending',
        completedAt:
          item.done === true
            ? validIsoDateTime(item.completedAt) ??
              `${dueOn}T12:00:00.000Z`
            : null,
      })
    }
  }

  for (const rawQuestion of asArray(root.questions)) {
    const question = asRecord(rawQuestion) as LegacyQuestionInput | null
    if (!question) continue

    const subjectName = cleanText(question.subject)
    const topicName = cleanText(question.topic)
    const occurredOn = validIsoDate(question.date)
    const total = Number(question.total)
    const correct = Number(question.correct)

    if (
      !subjectName ||
      !topicName ||
      !occurredOn ||
      !Number.isInteger(total) ||
      total <= 0 ||
      !Number.isInteger(correct) ||
      correct < 0 ||
      correct > total
    ) {
      warnings.push('Uma sessão de questões inválida foi ignorada.')
      continue
    }

    const topicKey = `${key(subjectName)}|${key(topicName)}`
    if (!knownTopicKeys.has(topicKey)) {
      warnings.push(
        `Sessão de questões de "${topicName}" ignorada por falta de assunto correspondente.`,
      )
      continue
    }

    questions.push({
      subjectName,
      topicName,
      total,
      correct,
      occurredOn,
    })
  }

  if (Array.isArray(root.schedule) && root.schedule.length) {
    warnings.push(
      'O horário semanal do backup legado ainda não é migrado nesta versão.',
    )
  }

  const recovery = asRecord(root.recovery)
  if (recovery && Array.isArray(recovery.plan) && recovery.plan.length) {
    warnings.push(
      'Planos antigos de 7 dias não são migrados; o MEDCID novo deve recalculá-los.',
    )
  }

  return {
    subjects,
    topics,
    reviews,
    questions,
    warnings: [...new Set(warnings)],
    sourceVersion:
      Number.isFinite(Number(root.dataVersion)) ? Number(root.dataVersion) : null,
    exportedAt: validIsoDateTime(root.exportedAt),
  }
}

export function parseLegacyBackupText(text: string): LegacyImportPreview {
  let parsed: unknown

  try {
    parsed = JSON.parse(text)
  } catch {
    throw new Error('O arquivo não contém JSON válido.')
  }

  return parseLegacyBackup(parsed)
}
