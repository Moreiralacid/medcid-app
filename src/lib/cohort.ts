/**
 * MEDCID cohort-facing text. Hypotheses for prototype workflows, not an
 * official UEA curriculum and not a research protocol.
 * All academic content must come from approved teaching plans.
 */
export type CohortId = 'incoming-first' | 'eighth-clinical'

export type CohortGuidance = {
  id: CohortId
  label: string
  onboarding: string
  planning: string
}

const FIRST: CohortGuidance = {
  id: 'incoming-first',
  label: 'Modelo de ambientação · 1º período',
  onboarding: 'Comece cadastrando as disciplinas e os primeiros prazos do seu plano de ensino. Você pode ajustar tudo depois.',
  planning: 'O foco é construir uma rotina viável: registre suas atividades e comece por uma tarefa de cada vez.',
}

const EIGHTH: CohortGuidance = {
  id: 'eighth-clinical',
  label: 'Modelo de organização acadêmica · 8º período',
  onboarding: 'Organize as disciplinas, atividades práticas e avaliações previstas no plano de ensino oficial.',
  planning: 'Compare prazos, revisões e desempenho em questões antes de ajustar suas prioridades. O MEDCID não substitui orientação clínica.',
}

/**
 * Restricts cohort-specific behavior to 1st and 8th periods.
 * Other semesters retain the shared planner without inferred curricula.
 */
export function getCohortGuidance(
  semester: number | null | undefined,
): CohortGuidance | null {
  if (semester === 1) return FIRST
  if (semester === 8) return EIGHTH
  return null
}
