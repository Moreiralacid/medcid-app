import test from 'node:test'
import assert from 'node:assert/strict'
import { addDaysLocal, calendarDaysUntil, formatLocalDate, todayIso } from './date.ts'

test('hoje usa data local, não UTC, à noite em Manaus', () => {
  const instant = new Date('2026-11-03T01:30:00Z') // 02/11 21:30 em Manaus
  assert.equal(todayIso(instant), '2026-11-02')
  assert.equal(calendarDaysUntil('2026-11-03', instant), 1)
})

test('soma dias pelo calendário, inclusive virada de mês e ano', () => {
  assert.equal(addDaysLocal('2026-11-30', 1), '2026-12-01')
  assert.equal(addDaysLocal('2026-12-31', 1), '2027-01-01')
  assert.equal(addDaysLocal('2026-11-02', 6), '2026-11-08')
  assert.equal(addDaysLocal('2026-11-02', -2), '2026-10-31')
})

test('diferença ignora hora e horário de verão', () => {
  const late = new Date('2026-11-03T03:30:00Z')
  assert.equal(formatLocalDate(late), '2026-11-02')
  assert.equal(calendarDaysUntil('2026-11-02', late), 0)
})

test('valida datas de calendário', () => {
  assert.throws(() => addDaysLocal('2026-02-30', 1))
  assert.throws(() => calendarDaysUntil('30/02/2026'))
})
