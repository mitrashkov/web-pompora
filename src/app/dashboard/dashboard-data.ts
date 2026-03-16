import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import {
  getBiweeklyKey,
  getDayKey,
  getMonthKey,
  getPlanEntitlements,
  normalizePlan,
} from "@/lib/credits"

export type DashboardUsageData = {
  plan: string
  slow: { used: number; limit: number; remaining: number; period: string }
  fast: {
    usedMonth: number
    limitMonth: number
    remainingMonth: number
    periodMonth: string
    usedDay: number
    dailyCap: number
    remainingDay: number
    periodDay: string
  } | null
}

export function formatPlan(plan: string | undefined) {
  const value = (plan || "starter").replace(/[_-]+/g, " ")
  return value.charAt(0).toUpperCase() + value.slice(1)
}

export async function getDashboardUsageData(userId: string): Promise<DashboardUsageData> {
  const fallback: DashboardUsageData = {
    plan: "starter",
    slow: { used: 42, limit: 100, remaining: 58, period: "current_biweek" },
    fast: {
      usedMonth: 1880,
      limitMonth: 3000,
      remainingMonth: 1120,
      periodMonth: "current_month",
      usedDay: 32,
      dailyCap: 50,
      remainingDay: 18,
      periodDay: "today",
    },
  }

  try {
    const admin = createSupabaseAdminClient()

    await admin
      .from("user_profile")
      .upsert(
        { id: userId, plan: "starter" },
        { onConflict: "id", ignoreDuplicates: true }
      )

    const { data: profileRows } = await admin
      .from("user_profile")
      .select("plan")
      .eq("id", userId)
      .limit(1)

    const plan = normalizePlan((profileRows?.[0]?.plan as string | undefined) || "starter")
    const entitlements = getPlanEntitlements(plan)

    const biweek = getBiweeklyKey()
    const month = getMonthKey()
    const day = getDayKey()

    const { data: creditRows } = await admin
      .from("credit_usage")
      .select("bucket, period, used")
      .eq("user_id", userId)
      .in("bucket", ["slow", "fast", "fast_daily"])
      .in("period", [biweek, month, day])

    const getUsed = (bucket: string, period: string) => {
      const row = (creditRows || []).find((r) => (r as any).bucket === bucket && (r as any).period === period) as
        | { used?: number }
        | undefined
      return Number(row?.used ?? 0)
    }

    const slowUsed = getUsed("slow", biweek)
    const slowLimit = entitlements.slowCreditsPerBiweek

    const fastMonthLimit = entitlements.fastCreditsPerMonth
    const fastDailyCap = entitlements.fastDailyCap
    const fastUsedMonth = fastMonthLimit > 0 ? getUsed("fast", month) : 0
    const fastUsedDay = fastDailyCap > 0 ? getUsed("fast_daily", day) : 0

    return {
      plan,
      slow: {
        used: slowUsed,
        limit: slowLimit,
        remaining: Math.max(0, slowLimit - slowUsed),
        period: biweek,
      },
      fast:
        fastMonthLimit > 0
          ? {
              usedMonth: fastUsedMonth,
              limitMonth: fastMonthLimit,
              remainingMonth: Math.max(0, fastMonthLimit - fastUsedMonth),
              periodMonth: month,
              usedDay: fastUsedDay,
              dailyCap: fastDailyCap,
              remainingDay: Math.max(0, fastDailyCap - fastUsedDay),
              periodDay: day,
            }
          : null,
    }
  } catch {
    return fallback
  }
}
