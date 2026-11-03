/** Two related products, separate in purpose, deployment and data. */
export const MEDCID_ECOSYSTEMS = {
  planner: {
    name: 'MEDCID Planner',
    repository: 'Moreiralacid/medcid-plano-de-estudos',
    siteUrl: 'https://moreiralacid.github.io/medcid-plano-de-estudos/',
    purpose: 'Planejamento, calendário, tarefas e organização da rotina acadêmica.',
    offer: 'Ferramenta independente; regras comerciais a definir separadamente.',
  },
  study: {
    name: 'MEDCID STUDY',
    repository: 'Moreiralacid/medcid-app',
    previewPath: '/central',
    purpose: 'Disciplinas, módulos teóricos, questões, flashcards e simulados.',
    offer: '1º período gratuito planejado; períodos seguintes premium no futuro.',
  },
} as const

export function isStudyRoute(route: string): boolean {
  return route === '/' || route === '/central'
}
