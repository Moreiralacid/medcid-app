import test from 'node:test'
import assert from 'node:assert/strict'
import {periodOneCatalog,futurePeriods,existingGithubProjects,publicModuleRoute,githubRepositoryUrl} from './moduleCatalog.ts'

test('catálogo do primeiro período é gratuito mas só demo pronta abre',()=>{
  assert.ok(periodOneCatalog.length>=2)
  assert.ok(periodOneCatalog.every(m=>m.period===1&&m.tier==='gift'))
  assert.deepEqual(periodOneCatalog.filter(m=>publicModuleRoute(m)),[periodOneCatalog[0]])
  assert.equal(publicModuleRoute(periodOneCatalog[0]),'/demo/primeiro-periodo')
  assert.ok(periodOneCatalog.slice(1).every(m=>publicModuleRoute(m)===null))
})

test('períodos futuros não aparecem como compráveis nem liberados',()=>{
  assert.equal(futurePeriods.length,11)
  assert.ok(futurePeriods.every(p=>p.period>1&&p.tier==='future-paid'&&p.state==='planned'))
})

test('projetos existentes têm referências GitHub e não URLs de paywall',()=>{
  assert.ok(existingGithubProjects.length>0)
  assert.ok(existingGithubProjects.every(p=>/^https:\/\/github\.com\/Moreiralacid\/[\w-]+$/.test(githubRepositoryUrl(p))))
})
