// normalizePlan: normaliza distintos formatos que el backend pueda devolver
// Devuelve 'premium' o 'plus' (por defecto 'plus')
export default function normalizePlan(plan) {
  // null/undefined -> plus
  if (plan === null || plan === undefined) return 'plus'

  // boolean true -> premium, false -> plus
  if (typeof plan === 'boolean') return plan ? 'premium' : 'plus'

  // número 1 -> premium, 0 -> plus
  if (typeof plan === 'number') return plan === 1 ? 'premium' : 'plus'

  // si es objeto, intentar extraer claves comunes
  if (typeof plan === 'object') {
    // { premium: true }
    if (plan.premium === true) return 'premium'
    if (plan.isPremium === true) return 'premium'
    // { plan: 'premium' }
    if (plan.plan) return normalizePlan(plan.plan)
    if (plan.type) return normalizePlan(plan.type)
  }

  // tratar como string
  try {
    const p = String(plan).toLowerCase().trim()
    if (p.includes('premium')) return 'premium'
    if (p === '1' || p === 'true') return 'premium'
  } catch {
    // ignore
  }

  return 'plus'
}
