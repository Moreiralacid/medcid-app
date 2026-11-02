export type Profile = {
  user_id: string
  display_name: string | null
  institution: string | null
  course: string
  semester: number | null
}

export type Subject = {
  id: string
  user_id: string
  name: string
  priority_weight: number
  created_at?: string
  updated_at?: string
}

export type Topic = {
  id: string
  user_id: string
  subject_id: string
  name: string
  difficulty: number
  mastery: number
  status: 'pending' | 'active' | 'done' | 'archived'
  created_at?: string
  updated_at?: string
}

export type Exam = {
  id: string
  user_id: string
  subject_id: string
  title: string
  exam_date: string
  weight: number | null
  created_at?: string
  updated_at?: string
}

export type QuestionLog = {
  id: string
  user_id: string
  subject_id: string
  topic_id: string | null
  occurred_on: string
  total: number
  correct: number
  created_at?: string
}

export type Subscription = {
  id: string
  user_id: string
  provider: string
  provider_customer_id: string | null
  provider_subscription_id: string | null
  plan: 'free' | 'pro' | string
  status: string
  current_period_end: string | null
  created_at?: string
  updated_at?: string
}

export type Review = {
  id: string
  user_id: string
  topic_id: string
  due_on: string
  interval_days: number
  status: 'pending' | 'completed' | 'skipped'
  completed_at: string | null
  created_at?: string
}

export type StudyPlan = {
  id: string
  user_id: string
  starts_on: string
  ends_on: string
  status: 'draft' | 'active' | 'completed' | 'archived'
  created_at?: string
  updated_at?: string
}

export type StudyPlanItem = {
  id: string
  user_id: string
  plan_id: string
  subject_id: string | null
  topic_id: string | null
  scheduled_for: string
  kind: 'theory' | 'questions' | 'review' | 'class' | 'other'
  minutes: number
  status: 'pending' | 'partial' | 'completed' | 'skipped'
  completed_at: string | null
  created_at?: string
}

export type PriorityInput = {
  subject: Subject
  exam?: Exam
  topics?: Topic[]
  overdueReviews?: number
  questionAccuracy?: number | null
}

export type PriorityResult = {
  subjectId: string
  subjectName: string
  score: number
  reason: string[]
  examDate: string | null
  daysUntilExam: number | null
  questionAccuracy: number | null
}

export type PlannedDraft = {
  subjectId: string | null
  topicId: string | null
  scheduledFor: string
  kind: StudyPlanItem['kind']
  minutes: number
  rationale: string
}
