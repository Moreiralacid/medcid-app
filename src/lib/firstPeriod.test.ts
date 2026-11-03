import test from 'node:test'
import assert from 'node:assert/strict'
import { createStarterWeek, prioritizeStarterTasks, starterSeed } from './firstPeriod.ts'

test('prioridade cresce quando o prazo se aproxima e não inclui tarefa concluída', () => {
  const { tasks } = starterSeed('2027-02-01')
  assert.equal(prioritizeStarterTasks(tasks, '2027-02-01')[0].id, 'semente-1')
  const changed = tasks.map(t => t.id === 'semente-1' ? { ...t, done: true } : t)
  assert.equal(prioritizeStarterTasks(changed, '2027-02-01').length, 2)
})

test('sem tarefas gera uma semana vazia', () => {
  assert.deepEqual(createStarterWeek([], '2027-02-01', 60), [])
})

test('plano respeita o limite diário e não duplica minutos', () => {
  const { tasks } = starterSeed('2027-02-01')
  const schedule = createStarterWeek(tasks, '2027-02-01', 30)
  const byDay = new Map<string, number>()
  const byTask = new Map<string, number>()
  for(const session of schedule) {
    byDay.set(session.date, (byDay.get(session.date) ?? 0) + session.minutes)
    byTask.set(session.taskId, (byTask.get(session.taskId) ?? 0) + session.minutes)
    assert.ok(session.date >= '2027-02-01' && session.date <= '2027-02-07')
  }
  for(const mins of byDay.values()) assert.ok(mins <= 30)
  for(const t of tasks) assert.equal(byTask.get(t.id), t.minutes)
})

test('restringe capacidade acima de 180 minutos', () => {
  const { tasks } = starterSeed('2027-02-01')
  const schedule = createStarterWeek(tasks, '2027-02-01', 10000)
  assert.ok(schedule.filter(s => s.date === '2027-02-01').reduce((a, b) => a + b.minutes, 0) <= 180)
})
