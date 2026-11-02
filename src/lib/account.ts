import { supabase } from './supabase'

type ExportTable =
  | 'profiles'
  | 'subjects'
  | 'topics'
  | 'exams'
  | 'reviews'
  | 'question_logs'
  | 'study_plans'
  | 'study_plan_items'

const EXPORT_TABLES: ExportTable[] = [
  'profiles',
  'subjects',
  'topics',
  'exams',
  'reviews',
  'question_logs',
  'study_plans',
  'study_plan_items',
]

export async function buildAccountExport(userId: string) {
  const payload: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    format: 'medcid-account-export',
    version: 1,
  }

  for (const table of EXPORT_TABLES) {
    const { data, error } = await supabase
      .from(table)
      .select('*')
      .eq('user_id', userId)

    if (error) throw error
    payload[table] = data ?? []
  }

  const { data: subscription, error: subscriptionError } = await supabase
    .from('subscriptions')
    .select('plan,status,current_period_end')
    .eq('user_id', userId)
    .maybeSingle()

  if (subscriptionError) throw subscriptionError
  payload.subscription = subscription

  return payload
}

export function downloadJsonExport(payload: unknown) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json',
  })

  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = `medcid-export-${new Date().toISOString().slice(0, 10)}.json`
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 0)
}

export async function requestAccountDeletion(): Promise<void> {
  const { error } = await supabase.functions.invoke('delete-account', {
    method: 'POST',
  })

  if (error) throw error
}
