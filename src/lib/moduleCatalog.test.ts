import test from 'node:test'
import assert from 'node:assert/strict'
import {periodOneCatalog,futurePeriods,existingGithubProjects,publicModuleRoute,githubRepositoryUrl} from './moduleCatalog.ts'

test('catálogo STUDY do primeiro período é gratuito, sem vincular o Planner',()=>{
  assert.ok(periodOneCatalog.length>=2)
  assert.ok(periodOneCatalog.every(m=>m.period===1&&m.tier==='gift'&&m.type==='subject'))
  assert.ok(periodOneCatalog.every(m=>m.state==='planned'&&publicModuleRoute(m)===null))
  assert.ok(periodOneCatalog.every(m=>!('route' in m) || !m.route?.includes('planner')))
})

test('períodos futuros não aparecem como compráveis nem liberados',()=>{
  assert.equal(futurePeriods.length,11)
  assert.ok(futurePeriods.every(p=>p.period>1&&p.tier==='future-paid'&&p.state==='planned'))
})

test('projetos existentes têm referências GitHub e não URLs de paywall',()=>{
  assert.ok(existingGithubProjects.length>0)
  assert.ok(existingGithubProjects.every(p=>!p.repository.includes('medcid-plano-de-estudos')))
  assert.ok(existingGithubProjects.every(p=>/^https:\/\/github\.com\/Moreiralacid\/[\w-]+$/.test(githubRepositoryUrl(p))))
})
