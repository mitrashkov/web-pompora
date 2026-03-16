"use server"

import { redirect } from "next/navigation"
import { headers } from "next/headers"
import { cookies } from "next/headers"

import { createSupabaseAdminClient } from "@/lib/supabase/admin"
import { generateApiKey } from "@/lib/apiKeys"
import { normalizePlan } from "@/lib/credits"
import { getAuth } from "@/lib/auth"
import { isValidTestLogin, TEST_LOGIN_COOKIE } from "@/lib/test-login"

function sanitizeNext(nextRaw: string | null) {
  const next = String(nextRaw || "").trim()
  if (!next.startsWith("/")) return "/dashboard"
  if (next.startsWith("//")) return "/dashboard"
  return next
}

export async function signIn(formData: FormData) {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const nextPathRaw = String(formData.get("next") ?? "")
  const nextPath = nextPathRaw.startsWith("/") ? nextPathRaw : ""

  try {
    const auth = await getAuth()
    await auth.api.signInEmail({
      body: {
        email,
        password,
        callbackURL: nextPath || "/dashboard",
      },
      headers: await headers(),
    })
  } catch (e) {
    redirect(`/login?error=${encodeURIComponent(e instanceof Error ? e.message : String(e))}`)
  }

  redirect(nextPath || "/dashboard")
}

export async function testSignIn(formData: FormData) {
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const nextPathRaw = String(formData.get("next") ?? "")
  const nextPath = sanitizeNext(nextPathRaw)

  if (!isValidTestLogin(email, password)) {
    redirect("/login?error=invalid_test_login")
  }

  const cookieStore = await cookies()
  cookieStore.set(TEST_LOGIN_COOKIE, email.trim().toLowerCase(), {
    httpOnly: true,
    sameSite: "lax",
    secure: false,
    path: "/",
    maxAge: 60 * 60 * 12,
  })

  redirect(nextPath)
}

export async function signUp(formData: FormData) {
  const firstName = String(formData.get("first_name") ?? "").trim()
  const lastName = String(formData.get("last_name") ?? "").trim()
  const email = String(formData.get("email") ?? "")
  const password = String(formData.get("password") ?? "")
  const plan = normalizePlan("starter")
  const nextPathRaw = String(formData.get("next") ?? "")
  const nextPath = sanitizeNext(nextPathRaw)

  const name = `${firstName} ${lastName}`.trim() || email

  let newUserId = ""
  try {
    const auth = await getAuth()
    const data = (await auth.api.signUpEmail({
      body: {
        name,
        email,
        password,
      },
      headers: await headers(),
    })) as any
    newUserId = String(data?.user?.id || "")
  } catch (e) {
    redirect(`/signup?error=${encodeURIComponent(e instanceof Error ? e.message : String(e))}`)
  }

  if (!newUserId) {
    redirect("/signup?error=signup_failed")
  }

  const admin = createSupabaseAdminClient()

  const { error: planError } = await admin.from("user_profile").upsert(
    {
      id: newUserId,
      plan,
    },
    { onConflict: "id" }
  )

  if (planError) {
    redirect("/signup?error=plan_save_failed")
  }

  const { raw, hash, last4 } = generateApiKey()

  const { error: keyError } = await admin.from("api_keys").upsert(
    {
      user_id: newUserId,
      key_hash: hash,
      key_last4: last4,
      plan,
    },
    { onConflict: "user_id" }
  )

  if (keyError) {
    redirect("/signup?error=api_key_create_failed")
  }

  const cookieStore = await cookies()
  cookieStore.set("pompora_new_api_key", raw, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 10,
  })

  redirect(nextPath)
}

export async function signOut() {
  const cookieStore = await cookies()
  cookieStore.delete(TEST_LOGIN_COOKIE)

  const auth = await getAuth()
  await auth.api.signOut({ headers: await headers() })
  redirect("/")
}
