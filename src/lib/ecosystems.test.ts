import test from 'node:test'
import assert from 'node:assert/strict'
import { MEDCID_ECOSYSTEMS, isStudyRoute } from './ecosystems.ts'

test('ecossistemas têm repositórios diferentes e propostas distintas', () => {
  assert.notEqual(MEDCID_ECOSYSTEMS.planner.repository, MEDCID_ECOSYSTEMS.study.repository)
  assert.notEqual(MEDCID_ECOSYSTEMS.planner.name, MEDCID_ECOSYSTEMS.study.name)
  assert.ok(MEDCID_ECOSYSTEMS.planner.siteUrl.startsWith('https://'))
})

test('somente raiz e central são entrada principal do Study', () => {
  assert.ok(isStudyRoute('/'))
  assert.ok(isStudyRoute('/central'))
  assert.equal(isStudyRoute('/demo/primeiro-periodo'), false)
  assert.equal(isStudyRoute('/app'), false)
})
