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

export type PriorityInput = {
  subject: Subject
  exam?: Exam
  topics?: Topic[]
  overdueReviews?: number
}

export type PriorityResult = {
  subjectId: string
  subjectName: string
  score: number
  reason: string[]
  examDate: string | null
  daysUntilExam: number | null
}
