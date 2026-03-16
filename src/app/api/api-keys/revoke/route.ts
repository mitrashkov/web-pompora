import { NextResponse } from "next/server"
import { cookies } from "next/headers"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { getSessionUserFromRequest } from "@/lib/authz"

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    if (authUser.userId === "test-user") {
      const cookieStore = await cookies()
      cookieStore.delete("pompora_test_api_key_last4")
      cookieStore.delete("pompora_test_api_key_created_at")
      cookieStore.delete("pompora_new_api_key")
      return NextResponse.json({ ok: true })
    }

    const admin = createSupabaseAdminClient()
    const { error } = await admin.from("api_keys").delete().eq("user_id", authUser.userId)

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
