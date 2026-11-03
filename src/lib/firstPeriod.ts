import { addDaysLocal, calendarDaysUntil } from './date.ts'

export type StarterSubject = { id: string; name: string }
export type StarterTask = {
  id: string
  subjectId: string
  title: string
  dueOn: string
  minutes: number
  difficulty: number
  done: boolean
}
export type StarterSuggestion = StarterTask & { score: number; explanation: string }
export type StarterSession = {
  date: string
  taskId: string
  minutes: number
}

/**
 * Transparent, non-validated organizational heuristic.
 * A deadline, a difficulty rating, and completion status control priority.
 */
export function prioritizeStarterTasks(
  tasks: StarterTask[],
  today: string,
): StarterSuggestion[] {
  return tasks.filter(t => !t.done).map(task => {
    const days = calendarDaysUntil(task.dueOn, new Date(today + 'T12:00:00'))
    const urgency = days < 0 ? 70 : days === 0 ? 65 : days === 1 ? 55
      : days <= 3 ? 45 : days <= 7 ? 30 : 12
    const difficulty = Math.min(5, Math.max(1, task.difficulty))
    const explanation = days < 0 ? 'Prazo vencido'
      : days === 0 ? 'Prazo hoje'
      : days === 1 ? 'Prazo amanhã'
      : 'Prazo em ' + days + ' dias'
    return { ...task, score: Math.min(100, urgency + difficulty * 4), explanation }
  }).sort((a, b) =>
    b.score - a.score || a.dueOn.localeCompare(b.dueOn) || a.id.localeCompare(b.id)
  )
}

/**
 * Allocates chunks of pending work, never exceeding the daily limit.
 * It is a draft: the student decides what to do and may adjust it.
 */
export function createStarterWeek(
  tasks: StarterTask[],
  today: string,
  dailyMinutes: number,
): StarterSession[] {
  const capacity = Math.max(15, Math.min(180, Math.round(dailyMinutes)))
  const prioritized = prioritizeStarterTasks(tasks, today)
  const remaining = new Map(prioritized.map(task => [task.id, Math.max(0, task.minutes)]))
  const sessions: StarterSession[] = []
  for (let day = 0; day < 7; day++) {
    const date = addDaysLocal(today, day)
    let free = capacity
    for (const task of prioritized) {
      const left = remaining.get(task.id) ?? 0
      if (free <= 0) break
      if (left <= 0) continue
      const amount = Math.min(left, free)
      sessions.push({ date, taskId: task.id, minutes: amount })
      remaining.set(task.id, left - amount)
      free -= amount
    }
  }
  return sessions
}

export function starterSeed(today: string): {
  subjects: StarterSubject[]
  tasks: StarterTask[]
} {
  const subjects = [
    { id: 'exemplo-a', name: 'Disciplina A · fictícia' },
    { id: 'exemplo-b', name: 'Disciplina B · fictícia' },
  ]
  const tasks: StarterTask[] = [
    { id: 'semente-1', subjectId: 'exemplo-a', title: 'Organizar anotações da primeira aula', dueOn: addDaysLocal(today, 1), minutes: 40, difficulty: 2, done: false },
    { id: 'semente-2', subjectId: 'exemplo-b', title: 'Ler o material introdutório', dueOn: addDaysLocal(today, 3), minutes: 70, difficulty: 3, done: false },
    { id: 'semente-3', subjectId: 'exemplo-a', title: 'Revisar o que foi estudado', dueOn: addDaysLocal(today, 5), minutes: 35, difficulty: 2, done: false },
  ]
  return { subjects, tasks }
}
