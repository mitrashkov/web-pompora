import { NextResponse } from "next/server"
import { cookies } from "next/headers"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { assertEncryptionKeyB64, encryptSecret } from "@/lib/crypto"
import { getSessionUserFromRequest } from "@/lib/authz"

function normalizeProvider(provider: unknown) {
  const p = String(provider || "openrouter").toLowerCase().trim()
  if (!p) return "openrouter"
  return p
}

async function readBody(request: Request) {
  const contentType = request.headers.get("content-type") || ""
  if (contentType.includes("application/json")) {
    const json = (await request.json()) as Record<string, unknown>
    return {
      provider: json.provider,
      apiKey: json.api_key ?? json.apiKey,
      action: json.action,
    }
  }

  if (
    contentType.includes("application/x-www-form-urlencoded") ||
    contentType.includes("multipart/form-data")
  ) {
    const form = await request.formData()
    return {
      provider: form.get("provider"),
      apiKey: form.get("api_key"),
      action: form.get("action"),
    }
  }

  return { provider: undefined, apiKey: undefined, action: undefined }
}

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const userId = authUser.userId

    if (userId === "test-user") {
      const cookieStore = await cookies()
      const { action, apiKey } = await readBody(request)
      const remove = String(action || "").toLowerCase() === "remove" || !apiKey

      if (remove) {
        cookieStore.delete("pompora_test_byok")
        return NextResponse.json({ ok: true, configured: false })
      }

      cookieStore.set("pompora_test_byok", "configured", {
        httpOnly: true,
        sameSite: "lax",
        secure: false,
        path: "/",
        maxAge: 60 * 60 * 12,
      })

      return NextResponse.json({ ok: true, configured: true })
    }

    const admin = createSupabaseAdminClient()

    const { provider, apiKey, action } = await readBody(request)
    const providerNorm = normalizeProvider(provider)

    const remove = String(action || "").toLowerCase() === "remove" || !apiKey

    if (remove) {
      await admin
        .from("user_keys")
        .delete()
        .eq("user_id", userId)
        .eq("provider", providerNorm)

      return NextResponse.json({ ok: true, configured: false })
    }

    const keyB64 = assertEncryptionKeyB64(process.env.POMPORA_ENCRYPTION_KEY)

    const encrypted = await encryptSecret(String(apiKey), keyB64)

    await admin
      .from("user_keys")
      .upsert(
        { user_id: userId, provider: providerNorm, encrypted_key: encrypted },
        { onConflict: "user_id,provider" }
      )

    return NextResponse.json({ ok: true, configured: true })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
