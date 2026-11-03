/**
 * Catálogo editorial da futura Central MEDCID.
 * Informações curriculares são apenas hipóteses até aprovação dos planos da UEA.
 * Este arquivo NÃO autoriza acesso a conteúdo pago nem representa billing.
 */
export type ModuleState = 'demo' | 'planned'
export type ModuleTier = 'gift' | 'future-paid'
export type StudyModule = {
  id: string
  title: string
  period: number
  tier: ModuleTier
  state: ModuleState
  summary: string
  type: 'planner' | 'subject'
  route?: string
}
export type LegacyGithubProject = {
  id: string
  title: string
  repository: string
  note: string
}

export const periodOneCatalog: StudyModule[] = [
  {
    id: 'p1-introducao',title:'Comece por aqui',
    period:1,tier:'gift',state:'demo',
    summary:'Planner inicial: disciplinas, atividades, foco do dia e semana editável.',
    type:'planner',route:'/demo/primeiro-periodo',
  },
  {
    id:'p1-anatomia',title:'Anatomia Humana I',period:1,tier:'gift',
    state:'planned',summary:'Futura identificação de estruturas, atlas e exercícios.',
    type:'subject',
  },
  {
    id:'p1-bases',title:'Bases Biológicas I',period:1,tier:'gift',
    state:'planned',summary:'Futura trilha teórica com questões e revisão.',
    type:'subject',
  },
  {
    id:'p1-atencao',title:'Atenção Integral à Saúde',period:1,tier:'gift',
    state:'planned',summary:'Futuros conceitos e atividades educativas.',
    type:'subject',
  },
  {
    id:'p1-metodologia',title:'Metodologia do Trabalho Científico',period:1,tier:'gift',
    state:'planned',summary:'Futuros exercícios de pesquisa e leitura crítica.',
    type:'subject',
  },
  {
    id:'p1-historia',title:'Introdução à Medicina e História da Medicina',
    period:1,tier:'gift',state:'planned',
    summary:'Futuros materiais históricos e conceitos introdutórios.',
    type:'subject',
  },
  {
    id:'p1-ingles',title:'Inglês Instrumental',period:1,tier:'gift',
    state:'planned',summary:'Futuras leituras e vocabulário acadêmico.',
    type:'subject',
  },
]

// Os títulos acima são EXEMPLOS BASEADOS EM MATRIZ ANTIGA, não grade 2027.
// Qualquer novo módulo fica sem URL até que conteúdo e fontes sejam verificados.
// Períodos 2–12 NÃO são disponibilizados por links estáticos públicos.
export const futurePeriods = Array.from({length:11},(_,i)=>i+2).map(period=>({
  period,
  tier:'future-paid' as const,
  state:'planned' as const,
}))

/**
 * Repositórios públicos do autor, para estudo da integração de sites
 * externos. Não equivalem a módulos premium protegidos.
 */
export const existingGithubProjects: LegacyGithubProject[] = [
  {id:'cardio',title:'Cardiologia',repository:'Moreiralacid/clinica-medica-cardiologia-med46',note:'Projeto acadêmico existente'},
  {id:'pneumo',title:'Pneumologia',repository:'Moreiralacid/clinica-medica-pneumologia-med46',note:'Projeto acadêmico existente'},
  {id:'psiquiatria',title:'Psiquiatria',repository:'Moreiralacid/psiquiatria-med46',note:'Projeto acadêmico existente'},
  {id:'urologia',title:'Urologia',repository:'Moreiralacid/urologia90',note:'Projeto acadêmico existente'},
  {id:'planner',title:'MEDCID Planner original',repository:'Moreiralacid/medcid-plano-de-estudos',note:'Referência de identidade visual e estudos'},
]

export function publicModuleRoute(module: StudyModule): string | null {
  // A demonstração só abre conteúdo próprio gratuito e efetivamente pronto.
  if(module.period!==1 || module.tier!=='gift' || module.state!=='demo') return null
  return module.route?.startsWith('/demo/') ? module.route : null
}

export function githubRepositoryUrl(project: LegacyGithubProject): string {
  return 'https://github.com/' + project.repository
}
