import { NextResponse } from "next/server"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { generateApiKey } from "@/lib/apiKeys"
import { normalizePlan } from "@/lib/credits"
import { getAuth } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    const auth = await getAuth()
    const session = (await auth.api.getSession({
      headers: request.headers,
    })) as any

    const user = session?.user as any
    if (!user?.id) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const admin = createSupabaseAdminClient()

    await admin
      .from("user_profile")
      .upsert({ id: user.id, plan: "starter" }, { onConflict: "id", ignoreDuplicates: true })

    const { data: profileRows } = await admin
      .from("user_profile")
      .select("plan")
      .eq("id", user.id)
      .limit(1)

    const plan = normalizePlan((profileRows?.[0]?.plan as string | undefined) || "starter")

    const { raw, hash, last4 } = generateApiKey()

    await admin.from("api_keys").delete().eq("user_id", user.id)

    const { error: insertError } = await admin.from("api_keys").insert({
      user_id: user.id,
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

    const avatarUrl = typeof user.image === "string" ? user.image : ""
    const name = typeof user.name === "string" ? user.name : ""

    let firstName = ""
    let lastName = ""
    if (name.trim()) {
      const parts = name
        .trim()
        .split(/\s+/)
        .filter(Boolean)
      firstName = parts[0] || ""
      lastName = parts.length > 1 ? parts[parts.length - 1] : ""
    }

    return NextResponse.json({
      apiKey: raw,
      plan,
      email: typeof user.email === "string" ? user.email : "",
      userId: user.id,
      avatarUrl,
      firstName,
      lastName,
    })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
