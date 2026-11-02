import { supabase } from './supabase'
import type { LegacyImportPreview } from './legacy'

type ImportResult = {
  subjectsCreated: number
  topicsCreated: number
  reviewsCreated: number
  questionsCreated: number
  subjectsReused: number
  topicsReused: number
}

function normalized(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .toLocaleLowerCase('pt-BR')
}

export async function importLegacyBackup(
  userId: string,
  preview: LegacyImportPreview,
): Promise<ImportResult> {
  const result: ImportResult = {
    subjectsCreated: 0,
    topicsCreated: 0,
    reviewsCreated: 0,
    questionsCreated: 0,
    subjectsReused: 0,
    topicsReused: 0,
  }

  const { data: existingSubjects, error: subjectReadError } = await supabase
    .from('subjects')
    .select('id,name')
    .eq('user_id', userId)

  if (subjectReadError) throw subjectReadError

  const subjectIdByName = new Map<string, string>(
    (existingSubjects ?? []).map((subject) => [
      normalized(subject.name),
      subject.id,
    ]),
  )

  for (const subject of preview.subjects) {
    const subjectKey = normalized(subject.name)
    const existingId = subjectIdByName.get(subjectKey)

    if (existingId) {
      result.subjectsReused += 1
      continue
    }

    const { data, error } = await supabase
      .from('subjects')
      .insert({
        user_id: userId,
        name: subject.name,
        priority_weight: subject.priorityWeight,
      })
      .select('id')
      .single()

    if (error) throw error
    subjectIdByName.set(subjectKey, data.id)
    result.subjectsCreated += 1
  }

  const { data: existingTopics, error: topicReadError } = await supabase
    .from('topics')
    .select('id,subject_id,name')
    .eq('user_id', userId)

  if (topicReadError) throw topicReadError

  const topicIdByKey = new Map<string, string>()

  for (const topic of existingTopics ?? []) {
    const subjectEntry = [...subjectIdByName.entries()].find(
      ([, id]) => id === topic.subject_id,
    )

    if (!subjectEntry) continue

    topicIdByKey.set(
      `${subjectEntry[0]}|${normalized(topic.name)}`,
      topic.id,
    )
  }

  for (const topic of preview.topics) {
    const subjectKey = normalized(topic.subjectName)
    const subjectId = subjectIdByName.get(subjectKey)
    if (!subjectId) continue

    const topicKey = `${subjectKey}|${normalized(topic.name)}`
    const existingId = topicIdByKey.get(topicKey)

    if (existingId) {
      result.topicsReused += 1
      continue
    }

    const { data, error } = await supabase
      .from('topics')
      .insert({
        user_id: userId,
        subject_id: subjectId,
        name: topic.name,
        difficulty: topic.difficulty,
        mastery: topic.mastery,
        status: topic.status,
      })
      .select('id')
      .single()

    if (error) throw error
    topicIdByKey.set(topicKey, data.id)
    result.topicsCreated += 1
  }

  const { data: existingReviews, error: reviewReadError } = await supabase
    .from('reviews')
    .select('topic_id,due_on,status')
    .eq('user_id', userId)

  if (reviewReadError) throw reviewReadError

  const existingReviewKeys = new Set(
    (existingReviews ?? []).map(
      (review) =>
        `${review.topic_id}|${review.due_on}|${review.status}`,
    ),
  )

  for (const review of preview.reviews) {
    const topicId = topicIdByKey.get(
      `${normalized(review.subjectName)}|${normalized(review.topicName)}`,
    )
    if (!topicId) continue

    const reviewKey = `${topicId}|${review.dueOn}|${review.status}`
    if (existingReviewKeys.has(reviewKey)) continue

    const { error } = await supabase
      .from('reviews')
      .insert({
        user_id: userId,
        topic_id: topicId,
        due_on: review.dueOn,
        interval_days: 1,
        status: review.status,
        completed_at: review.completedAt,
      })

    if (error) throw error
    existingReviewKeys.add(reviewKey)
    result.reviewsCreated += 1
  }

  const { data: existingQuestions, error: questionReadError } = await supabase
    .from('question_logs')
    .select('subject_id,topic_id,occurred_on,total,correct')
    .eq('user_id', userId)

  if (questionReadError) throw questionReadError

  const existingQuestionKeys = new Set(
    (existingQuestions ?? []).map(
      (question) =>
        `${question.subject_id}|${question.topic_id ?? ''}|${question.occurred_on}|${question.total}|${question.correct}`,
    ),
  )

  for (const question of preview.questions) {
    const subjectKey = normalized(question.subjectName)
    const subjectId = subjectIdByName.get(subjectKey)
    const topicId = topicIdByKey.get(
      `${subjectKey}|${normalized(question.topicName)}`,
    )

    if (!subjectId || !topicId) continue

    const questionKey =
      `${subjectId}|${topicId}|${question.occurredOn}|${question.total}|${question.correct}`

    if (existingQuestionKeys.has(questionKey)) continue

    const { error } = await supabase
      .from('question_logs')
      .insert({
        user_id: userId,
        subject_id: subjectId,
        topic_id: topicId,
        occurred_on: question.occurredOn,
        total: question.total,
        correct: question.correct,
      })

    if (error) throw error
    existingQuestionKeys.add(questionKey)
    result.questionsCreated += 1
  }

  return result
}
