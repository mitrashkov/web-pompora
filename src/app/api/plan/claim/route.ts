import { NextResponse } from "next/server"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { normalizePlan } from "@/lib/credits"
import { getSessionUserFromRequest } from "@/lib/authz"

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const userId = authUser.userId
    const admin = createSupabaseAdminClient()

    const body = (await request.json().catch(() => null)) as { plan?: unknown } | null
    const plan = normalizePlan(body?.plan)

    if (plan !== "starter" && plan !== "plus" && plan !== "pro") {
      return NextResponse.json({ error: "bad_request" }, { status: 400 })
    }

    const { error: profileErr } = await admin
      .from("user_profile")
      .upsert({ id: userId, plan }, { onConflict: "id" })

    if (profileErr) {
      return NextResponse.json(
        { error: "internal_error", details: profileErr.message },
        { status: 500 }
      )
    }

    const { error: keyErr } = await admin
      .from("api_keys")
      .update({ plan })
      .eq("user_id", userId)

    if (keyErr) {
      return NextResponse.json(
        { error: "internal_error", details: keyErr.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ ok: true, plan })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
