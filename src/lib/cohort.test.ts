import test from 'node:test'
import assert from 'node:assert/strict'
import { getCohortGuidance } from './cohort.ts'

test('1º período usa apenas orientações de ambientação', () => {
  const model = getCohortGuidance(1)
  assert.equal(model?.id, 'incoming-first')
  assert.match(model!.onboarding, /disciplinas/)
})

test('8º período usa organização acadêmica sem alegar suporte clínico', () => {
  const model = getCohortGuidance(8)
  assert.equal(model?.id, 'eighth-clinical')
  assert.match(model!.planning, /não substitui orientação clínica/)
})

test('não atribui modelo indevido a outros períodos', () => {
  for (const value of [0, 2, 6, 7, 9, 12, null, undefined]) {
    assert.equal(getCohortGuidance(value), null)
  }
})
