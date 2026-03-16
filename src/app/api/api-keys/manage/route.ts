import { NextResponse } from "next/server"
import { cookies } from "next/headers"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { getSessionUserFromRequest } from "@/lib/authz"

type RequestBody = {
  key_last4?: string
  created_at?: string
  mode?: "revoke" | "delete"
}

type TestKeyRow = {
  name: string
  plan: string
  key_last4: string
  created_at: string
  last_used: string | null
  status?: "active" | "revoked"
}

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const body = (await request.json().catch(() => null)) as RequestBody | null
    const keyLast4 = body?.key_last4 || ""
    const createdAt = body?.created_at || ""
    const mode = body?.mode === "delete" ? "delete" : "revoke"

    if (!keyLast4 || !createdAt) {
      return NextResponse.json({ error: "bad_request" }, { status: 400 })
    }

    if (authUser.userId === "test-user") {
      const cookieStore = await cookies()
      const rawList = cookieStore.get("pompora_test_api_keys")?.value
      const parsed = rawList ? ((JSON.parse(rawList) as TestKeyRow[]) ?? []) : []

      const nextList =
        mode === "delete"
          ? parsed.filter(
              (item) => !(item.key_last4 === keyLast4 && item.created_at === createdAt)
            )
          : parsed.map((item) =>
              item.key_last4 === keyLast4 && item.created_at === createdAt
                ? { ...item, status: "revoked" as const }
                : item
            )

      cookieStore.set("pompora_test_api_keys", JSON.stringify(nextList), {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 60 * 60 * 12,
      })

      return NextResponse.json({ ok: true })
    }

    const admin = createSupabaseAdminClient()
    const { error } = await admin
      .from("api_keys")
      .delete()
      .eq("user_id", authUser.userId)
      .eq("key_last4", keyLast4)
      .eq("created_at", createdAt)

    if (error) {
      return NextResponse.json(
        { error: "internal_error", details: error.message },
        { status: 500 }
      )
    }

    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
