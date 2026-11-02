/**
 * Calendar dates (YYYY-MM-DD) for the user's local timezone.
 * Use local calendar components, not toISOString(), which uses UTC.
 */
export function formatLocalDate(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

export function todayIso(now = new Date()): string {
  return formatLocalDate(now)
}

function parseDateOnly(iso: string): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) throw new Error('Data inválida: utilize YYYY-MM-DD')

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day, 12)

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error('Data inexistente no calendário')
  }

  return { year, month, day }
}

export function addDaysLocal(iso: string, days: number): string {
  if (!Number.isInteger(days)) throw new Error('O deslocamento deve ser inteiro')
  const { year, month, day } = parseDateOnly(iso)
  const date = new Date(year, month - 1, day, 12)
  date.setDate(date.getDate() + days)
  return formatLocalDate(date)
}

export function calendarDaysUntil(iso: string, now = new Date()): number {
  const { year, month, day } = parseDateOnly(iso)
  const targetUtc = Date.UTC(year, month - 1, day)
  const currentUtc = Date.UTC(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  )
  return Math.round((targetUtc - currentUtc) / 86_400_000)
}
