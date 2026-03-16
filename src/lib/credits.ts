export type Plan = "starter" | "plus" | "pro" | string

export function normalizePlan(plan: unknown): Plan {
  const p = String(plan || "starter").toLowerCase().trim()
  if (p === "free") return "starter"
  if (p === "pro_plus" || p === "proplus" || p === "pro+") return "pro"
  if (p === "starter" || p === "plus" || p === "pro") return p
  return p
}

export function getPlanEntitlements(planRaw: unknown) {
  const plan = normalizePlan(planRaw)
  if (plan === "starter") {
    return {
      plan,
      slowCreditsPerBiweek: 25,
      fastCreditsPerMonth: 0,
      fastDailyCap: 0,
    }
  }

  if (plan === "plus") {
    return {
      plan,
      slowCreditsPerBiweek: 50,
      fastCreditsPerMonth: 150,
      fastDailyCap: 100,
    }
  }

  if (plan === "pro") {
    return {
      plan,
      slowCreditsPerBiweek: 150,
      fastCreditsPerMonth: 300,
      fastDailyCap: 150,
    }
  }

  return {
    plan,
    slowCreditsPerBiweek: 25,
    fastCreditsPerMonth: 0,
    fastDailyCap: 0,
  }
}

function getIsoWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const weekYear = d.getUTCFullYear()
  const yearStart = new Date(Date.UTC(weekYear, 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
  return { weekYear, week }
}

export function getBiweeklyKey(date = new Date()) {
  const { weekYear, week } = getIsoWeekKey(date)
  const biweek = Math.ceil(week / 2)
  return `${weekYear}-biweek-${String(biweek).padStart(2, "0")}`
}

export function getMonthKey(date = new Date()) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  return `${year}-month-${month}`
}

export function getDayKey(date = new Date()) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-day-${month}-${day}`
}
