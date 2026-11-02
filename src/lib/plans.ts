export type CommercialPlan = 'free' | 'pro'

export type PlanEntitlements = {
  cloudSync: boolean
  adaptivePlanner: boolean
  advancedAnalytics: boolean
  unlimitedHistory: boolean
  aiFeatures: boolean
}

export const PLAN_ENTITLEMENTS: Record<CommercialPlan, PlanEntitlements> = {
  free: {
    cloudSync: true,
    adaptivePlanner: true,
    advancedAnalytics: false,
    unlimitedHistory: false,
    aiFeatures: false,
  },
  pro: {
    cloudSync: true,
    adaptivePlanner: true,
    advancedAnalytics: true,
    unlimitedHistory: true,
    aiFeatures: true,
  },
}

export const BETA_ACCESS = {
  // Durante o beta, não bloquear o núcleo que precisamos validar.
  adaptivePlannerForFree: true,
  legacyImportForFree: true,
} as const

export function normalizePlan(value: string | null | undefined): CommercialPlan {
  return value === 'pro' ? 'pro' : 'free'
}
