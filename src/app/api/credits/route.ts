import { NextResponse } from "next/server"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { getBiweeklyKey, getDayKey, getMonthKey, getPlanEntitlements, normalizePlan } from "@/lib/credits"
import { getSessionUserFromRequest } from "@/lib/authz"

export async function GET(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const userId = authUser.userId
    const admin = createSupabaseAdminClient()

    await admin
      .from("user_profile")
      .upsert({ id: userId, plan: "starter" }, { onConflict: "id", ignoreDuplicates: true })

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

    return NextResponse.json({
      plan,
      slow: {
        limit: slowLimit,
        used: slowUsed,
        remaining: Math.max(0, slowLimit - slowUsed),
        resets: "biweekly",
        period: biweek,
      },
      fast: {
        limit_month: fastMonthLimit,
        used_month: fastUsedMonth,
        remaining_month: Math.max(0, fastMonthLimit - fastUsedMonth),
        daily_cap: fastDailyCap,
        used_today: fastUsedDay,
        remaining_today: Math.max(0, fastDailyCap - fastUsedDay),
        period_month: month,
        period_day: day,
      },
    })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
