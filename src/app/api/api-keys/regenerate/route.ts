import { NextResponse } from "next/server"
import { cookies } from "next/headers"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { generateApiKey } from "@/lib/apiKeys"
import { normalizePlan } from "@/lib/credits"
import { getSessionUserFromRequest } from "@/lib/authz"

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const userId = authUser.userId
    const body = (await request.json().catch(() => null)) as { name?: string } | null
    const trimmedName = body?.name?.trim() || ""
    const keyName = trimmedName.slice(0, 64) || "Default key"

    if (userId === "test-user") {
      const raw = `pompora_live_sk-test_${Math.random().toString(36).slice(2, 18)}`
      const last4 = raw.slice(-4)
      const cookieStore = await cookies()
      const createdAt = new Date().toISOString()
      const rawList = cookieStore.get("pompora_test_api_keys")?.value
      const parsed = rawList
        ? ((JSON.parse(rawList) as Array<{
            name: string
            plan: string
            key_last4: string
            created_at: string
            last_used: string | null
            status?: "active" | "revoked"
          }>) ?? [])
        : []

      cookieStore.set("pompora_new_api_key", raw, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 60 * 10,
      })

      cookieStore.set(
        "pompora_test_api_keys",
        JSON.stringify([
          {
            name: keyName,
            plan: "starter",
            key_last4: last4,
            created_at: createdAt,
            last_used: createdAt,
            status: "active",
          },
          ...parsed.filter((item) => item && typeof item.key_last4 === "string"),
        ]),
        {
          httpOnly: true,
          sameSite: "lax",
          secure: false,
          path: "/",
          maxAge: 60 * 60 * 12,
        }
      )

      cookieStore.set("pompora_test_api_key_name", keyName, {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 60 * 60 * 12,
      })

      return NextResponse.json({ ok: true })
    }

    const admin = createSupabaseAdminClient()

    const { data: profileRows } = await admin
      .from("user_profile")
      .select("plan")
      .eq("id", userId)
      .limit(1)

    const plan = normalizePlan((profileRows?.[0]?.plan as string | undefined) || "starter")

    const { raw, hash, last4 } = generateApiKey()

    const { error: insertError } = await admin.from("api_keys").insert({
      user_id: userId,
      name: keyName,
      key_hash: hash,
      key_last4: last4,
      plan,
    })

    if (insertError) {
      return NextResponse.json(
        { error: "internal_error", details: insertError.message },
        { status: 500 }
      )
    }

    const cookieStore = await cookies()
    cookieStore.set("pompora_new_api_key", raw, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 10,
    })

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
