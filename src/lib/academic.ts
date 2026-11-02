import { supabase } from './supabase'
import type {
  Exam,
  PlannedDraft,
  QuestionLog,
  Profile,
  Review,
  StudyPlan,
  StudyPlanItem,
  Subject,
  Subscription,
  Topic,
} from '../types/domain'

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('user_id,display_name,institution,course,semester')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data as Profile | null
}

export async function saveProfile(profile: Profile): Promise<Profile> {
  const { data, error } = await supabase
    .from('profiles')
    .upsert(profile, { onConflict: 'user_id' })
    .select('user_id,display_name,institution,course,semester')
    .single()

  if (error) throw error
  return data as Profile
}

export async function listSubjects(userId: string): Promise<Subject[]> {
  const { data, error } = await supabase
    .from('subjects')
    .select('id,user_id,name,priority_weight,created_at,updated_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as Subject[]
}

export async function createSubject(
  userId: string,
  name: string,
  priorityWeight: number,
): Promise<Subject> {
  const { data, error } = await supabase
    .from('subjects')
    .insert({
      user_id: userId,
      name: name.trim(),
      priority_weight: priorityWeight,
    })
    .select('id,user_id,name,priority_weight,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Subject
}

export async function listTopics(userId: string): Promise<Topic[]> {
  const { data, error } = await supabase
    .from('topics')
    .select('id,user_id,subject_id,name,difficulty,mastery,status,created_at,updated_at')
    .eq('user_id', userId)
    .neq('status', 'archived')
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as Topic[]
}

export async function createTopic(
  userId: string,
  subjectId: string,
  name: string,
  difficulty: number,
  mastery: number,
): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .insert({
      user_id: userId,
      subject_id: subjectId,
      name: name.trim(),
      difficulty,
      mastery,
      status: 'pending',
    })
    .select('id,user_id,subject_id,name,difficulty,mastery,status,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Topic
}

export async function updateTopicState(
  userId: string,
  topicId: string,
  patch: Pick<Topic, 'difficulty' | 'mastery' | 'status'>,
): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .update(patch)
    .eq('user_id', userId)
    .eq('id', topicId)
    .select('id,user_id,subject_id,name,difficulty,mastery,status,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Topic
}

export async function listExams(userId: string): Promise<Exam[]> {
  const { data, error } = await supabase
    .from('exams')
    .select('id,user_id,subject_id,title,exam_date,weight,created_at,updated_at')
    .eq('user_id', userId)
    .order('exam_date', { ascending: true })

  if (error) throw error
  return (data ?? []) as Exam[]
}

export async function createExam(
  userId: string,
  subjectId: string,
  title: string,
  examDate: string,
): Promise<Exam> {
  const { data, error } = await supabase
    .from('exams')
    .insert({
      user_id: userId,
      subject_id: subjectId,
      title: title.trim(),
      exam_date: examDate,
    })
    .select('id,user_id,subject_id,title,exam_date,weight,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Exam
}

export async function listReviews(userId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('id,user_id,topic_id,due_on,interval_days,status,completed_at,created_at')
    .eq('user_id', userId)
    .order('due_on', { ascending: true })

  if (error) throw error
  return (data ?? []) as Review[]
}

export async function createReview(
  userId: string,
  topicId: string,
  dueOn: string,
  intervalDays = 1,
): Promise<Review> {
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      user_id: userId,
      topic_id: topicId,
      due_on: dueOn,
      interval_days: intervalDays,
      status: 'pending',
    })
    .select('id,user_id,topic_id,due_on,interval_days,status,completed_at,created_at')
    .single()

  if (error) throw error
  return data as Review
}

export async function completeReview(
  userId: string,
  reviewId: string,
): Promise<Review> {
  const { data, error } = await supabase
    .from('reviews')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .eq('id', reviewId)
    .select('id,user_id,topic_id,due_on,interval_days,status,completed_at,created_at')
    .single()

  if (error) throw error
  return data as Review
}

export async function createStudyPlan(
  userId: string,
  startsOn: string,
  endsOn: string,
  drafts: PlannedDraft[],
): Promise<{ plan: StudyPlan; items: StudyPlanItem[] }> {
  // A single PostgreSQL RPC archives the prior plan and inserts the new one
  // atomically. Any invalid item rolls the entire operation back.
  const itemsPayload = drafts.map((draft) => ({
    subject_id: draft.subjectId,
    topic_id: draft.topicId,
    scheduled_for: draft.scheduledFor,
    kind: draft.kind,
    minutes: draft.minutes,
  }))

  const { data: planId, error: rpcError } = await supabase.rpc(
    'replace_active_study_plan',
    {
      p_starts_on: startsOn,
      p_ends_on: endsOn,
      p_items: itemsPayload,
    },
  )

  if (rpcError) throw rpcError
  if (typeof planId !== 'string') {
    throw new Error('O banco não retornou o identificador do novo plano.')
  }

  const [{ data: planData, error: planError }, { data: itemData, error: itemError }] =
    await Promise.all([
      supabase
        .from('study_plans')
        .select('id,user_id,starts_on,ends_on,status,created_at,updated_at')
        .eq('user_id', userId)
        .eq('id', planId)
        .single(),
      supabase
        .from('study_plan_items')
        .select('id,user_id,plan_id,subject_id,topic_id,scheduled_for,kind,minutes,status,completed_at,created_at')
        .eq('user_id', userId)
        .eq('plan_id', planId)
        .order('scheduled_for', { ascending: true }),
    ])

  if (planError) throw planError
  if (itemError) throw itemError

  return {
    plan: planData as StudyPlan,
    items: (itemData ?? []) as StudyPlanItem[],
  }
}

export async function listActivePlanItems(
  userId: string,
): Promise<StudyPlanItem[]> {
  const { data: plans, error: planError } = await supabase
    .from('study_plans')
    .select('id')
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)

  if (planError) throw planError
  const planId = plans?.[0]?.id
  if (!planId) return []

  const { data, error } = await supabase
    .from('study_plan_items')
    .select('id,user_id,plan_id,subject_id,topic_id,scheduled_for,kind,minutes,status,completed_at,created_at')
    .eq('user_id', userId)
    .eq('plan_id', planId)
    .order('scheduled_for', { ascending: true })
    .order('created_at', { ascending: true })

  if (error) throw error
  return (data ?? []) as StudyPlanItem[]
}


export async function completePlanItem(
  userId: string,
  itemId: string,
): Promise<StudyPlanItem> {
  const { data, error } = await supabase
    .from('study_plan_items')
    .update({
      status: 'completed',
      completed_at: new Date().toISOString(),
    })
    .eq('user_id', userId)
    .eq('id', itemId)
    .select('id,user_id,plan_id,subject_id,topic_id,scheduled_for,kind,minutes,status,completed_at,created_at')
    .single()

  if (error) throw error
  return data as StudyPlanItem
}

export async function trackProductEvent(
  userId: string,
  eventName: string,
  properties: Record<string, string | number | boolean | null> = {},
): Promise<void> {
  const { error } = await supabase
    .from('product_events')
    .insert({
      user_id: userId,
      event_name: eventName,
      properties,
    })

  if (error) {
    // Analytics must never block the core study flow.
    console.warn('MEDCID analytics event failed', eventName, error.message)
  }
}


export async function listQuestionLogs(userId: string): Promise<QuestionLog[]> {
  const { data, error } = await supabase
    .from('question_logs')
    .select('id,user_id,subject_id,topic_id,occurred_on,total,correct,created_at')
    .eq('user_id', userId)
    .order('occurred_on', { ascending: false })
    .order('created_at', { ascending: false })

  if (error) throw error
  return (data ?? []) as QuestionLog[]
}

export async function createQuestionLog(
  userId: string,
  subjectId: string,
  topicId: string | null,
  occurredOn: string,
  total: number,
  correct: number,
): Promise<QuestionLog> {
  const { data, error } = await supabase
    .from('question_logs')
    .insert({
      user_id: userId,
      subject_id: subjectId,
      topic_id: topicId,
      occurred_on: occurredOn,
      total,
      correct,
    })
    .select('id,user_id,subject_id,topic_id,occurred_on,total,correct,created_at')
    .single()

  if (error) throw error
  return data as QuestionLog
}

export async function deleteQuestionLog(
  userId: string,
  questionLogId: string,
): Promise<void> {
  const { error } = await supabase
    .from('question_logs')
    .delete()
    .eq('user_id', userId)
    .eq('id', questionLogId)

  if (error) throw error
}

export async function updateSubject(
  userId: string,
  subjectId: string,
  patch: Pick<Subject, 'name' | 'priority_weight'>,
): Promise<Subject> {
  const { data, error } = await supabase
    .from('subjects')
    .update({
      name: patch.name.trim(),
      priority_weight: patch.priority_weight,
    })
    .eq('user_id', userId)
    .eq('id', subjectId)
    .select('id,user_id,name,priority_weight,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Subject
}

export async function deleteSubject(
  userId: string,
  subjectId: string,
): Promise<void> {
  const { error } = await supabase
    .from('subjects')
    .delete()
    .eq('user_id', userId)
    .eq('id', subjectId)

  if (error) throw error
}

export async function updateExam(
  userId: string,
  examId: string,
  patch: Pick<Exam, 'title' | 'exam_date'>,
): Promise<Exam> {
  const { data, error } = await supabase
    .from('exams')
    .update({
      title: patch.title.trim(),
      exam_date: patch.exam_date,
    })
    .eq('user_id', userId)
    .eq('id', examId)
    .select('id,user_id,subject_id,title,exam_date,weight,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Exam
}

export async function deleteExam(
  userId: string,
  examId: string,
): Promise<void> {
  const { error } = await supabase
    .from('exams')
    .delete()
    .eq('user_id', userId)
    .eq('id', examId)

  if (error) throw error
}

export async function updateTopic(
  userId: string,
  topicId: string,
  patch: Pick<Topic, 'name' | 'difficulty' | 'mastery' | 'status'>,
): Promise<Topic> {
  const { data, error } = await supabase
    .from('topics')
    .update({
      name: patch.name.trim(),
      difficulty: patch.difficulty,
      mastery: patch.mastery,
      status: patch.status,
    })
    .eq('user_id', userId)
    .eq('id', topicId)
    .select('id,user_id,subject_id,name,difficulty,mastery,status,created_at,updated_at')
    .single()

  if (error) throw error
  return data as Topic
}

export async function deleteTopic(
  userId: string,
  topicId: string,
): Promise<void> {
  const { error } = await supabase
    .from('topics')
    .delete()
    .eq('user_id', userId)
    .eq('id', topicId)

  if (error) throw error
}

export async function deleteReview(
  userId: string,
  reviewId: string,
): Promise<void> {
  const { error } = await supabase
    .from('reviews')
    .delete()
    .eq('user_id', userId)
    .eq('id', reviewId)

  if (error) throw error
}

export async function getSubscription(
  userId: string,
): Promise<Subscription | null> {
  const { data, error } = await supabase
    .from('subscriptions')
    .select('id,user_id,provider,provider_customer_id,provider_subscription_id,plan,status,current_period_end,created_at,updated_at')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data as Subscription | null
}
