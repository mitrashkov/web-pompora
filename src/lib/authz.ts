import crypto from "crypto"

import { getAuth } from "@/lib/auth"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import {
  createTestUser,
  hasTestLoginCookieValue,
  TEST_LOGIN_COOKIE,
} from "@/lib/test-login"

function getBearerToken(request: Request) {
  const raw = request.headers.get("authorization") || ""
  const m = raw.match(/^Bearer\s+(.+)$/i)
  return m?.[1] || null
}

function getCookieValue(request: Request, name: string) {
  const raw = request.headers.get("cookie") || ""
  const cookie = raw
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))

  if (!cookie) return undefined

  return decodeURIComponent(cookie.slice(name.length + 1))
}

export async function getSessionUserFromRequest(request: Request): Promise<
  | { userId: string; email: string }
  | null
> {
  const testLoginCookie = getCookieValue(request, TEST_LOGIN_COOKIE)
  if (hasTestLoginCookieValue(testLoginCookie)) {
    const testUser = createTestUser()
    return { userId: testUser.id, email: testUser.email }
  }

  const token = getBearerToken(request)
  if (token && token.startsWith("pompora_live_sk-")) {
    const hash = crypto.createHash("sha256").update(token).digest("hex")
    const admin = createSupabaseAdminClient()

    const { data: rows } = await admin
      .from("api_keys")
      .select("user_id")
      .eq("key_hash", hash)
      .limit(1)

    const userId = (rows?.[0] as any)?.user_id
    if (typeof userId === "string" && userId) {
      return { userId, email: "" }
    }

    return null
  }

  try {
    const auth = await getAuth()
    const session = (await auth.api.getSession({
      headers: request.headers,
    })) as any

    const userId = session?.user?.id
    if (typeof userId !== "string" || !userId) return null

    const email = typeof session?.user?.email === "string" ? session.user.email : ""

    return { userId, email }
  } catch {
    return null
  }
}
