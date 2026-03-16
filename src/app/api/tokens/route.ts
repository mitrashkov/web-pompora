import { NextResponse } from "next/server"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { getBiweeklyKey, getPlanEntitlements, normalizePlan } from "@/lib/credits"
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

    const period = getBiweeklyKey()
    const { data: creditRows } = await admin
      .from("credit_usage")
      .select("used")
      .eq("user_id", userId)
      .eq("bucket", "slow")
      .eq("period", period)
      .limit(1)

    const used = Number((creditRows?.[0] as any)?.used ?? 0)
    const limit = entitlements.slowCreditsPerBiweek
    const tokens_left = Math.max(0, limit - used)

    return NextResponse.json({ plan, tokens_left })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
