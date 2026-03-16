export type Plan = "free" | "pro" | "pro_plus" | string

export function getPlanLimit(plan: Plan) {
  if (plan === "pro_plus") return 500
  if (plan === "pro") return 200
  if (plan === "free") return 15
  return 15
}

function getIsoWeekKey(date = new Date()) {
  const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const weekYear = d.getUTCFullYear()
  const yearStart = new Date(Date.UTC(weekYear, 0, 1))
  const week = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
  return `${weekYear}-week-${String(week).padStart(2, "0")}`
}

function getMonthKey(date = new Date()) {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  return `${year}-month-${month}`
}

export function getUsagePeriod(plan: Plan, date = new Date()) {
  if (plan === "pro" || plan === "pro_plus") return getMonthKey(date)
  return getIsoWeekKey(date)
}
