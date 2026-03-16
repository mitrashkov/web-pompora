import { NextResponse } from "next/server"

import { getBiweeklyKey, getDayKey, getMonthKey, getPlanEntitlements, normalizePlan } from "@/lib/credits"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

function getBearerToken(request: Request) {
  const auth = request.headers.get("authorization") || ""
  const m = auth.match(/^Bearer\s+(.+)$/i)
  return m?.[1] || null
}

async function sha256Hex(input: string) {
  const data = new TextEncoder().encode(input)
  const hash = await crypto.subtle.digest("SHA-256", data)
  const bytes = new Uint8Array(hash)
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("")
}

export async function GET(request: Request) {
  try {
    const apiKey = getBearerToken(request)
    if (!apiKey) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const hash = await sha256Hex(apiKey)

    const supabase = createSupabaseAdminClient()

    const { data: keyRows } = await supabase
      .from("api_keys")
      .select("user_id,plan")
      .eq("key_hash", hash)
      .limit(1)

    const userId = String((keyRows?.[0] as any)?.user_id || "")
    if (!userId) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const plan = normalizePlan(String((keyRows?.[0] as any)?.plan || "starter"))
    const entitlements = getPlanEntitlements(plan)

    const biweek = getBiweeklyKey()
    const month = getMonthKey()
    const day = getDayKey()

    const { data: creditRows } = await supabase
      .from("credit_usage")
      .select("bucket, period, used")
      .eq("user_id", userId)
      .in("bucket", ["slow", "fast", "fast_daily"])
      .in("period", [biweek, month, day])

    const getUsed = (bucket: string, period: string) => {
      const row = (creditRows || []).find(
        (r) => (r as any).bucket === bucket && (r as any).period === period
      ) as { used?: number } | undefined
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
