import { supabase } from './supabase'
import type { Exam, Profile, Subject } from '../types/domain'

export async function getProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('user_id,display_name,institution,course,semester')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) throw error
  return data as Profile | null
}

export async function saveProfile(
  profile: Profile,
): Promise<Profile> {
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
