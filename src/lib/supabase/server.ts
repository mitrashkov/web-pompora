import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"

function sanitizeEnv(value: string | undefined) {
  const v = (value || "").trim()
  return v.replace(/^['"]|['"]$/g, "")
}

function sanitizeSupabaseUrl(value: string | undefined) {
  const v = sanitizeEnv(value)
  if (!v) return ""
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`
  // Validate
  // eslint-disable-next-line no-new
  new URL(withScheme)
  return withScheme
}

export async function createSupabaseServerClient() {
  const cookieStore = await cookies()

  let supabaseUrl = ""
  let supabaseAnonKey = ""

  try {
    supabaseUrl = sanitizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)
    supabaseAnonKey = sanitizeEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  } catch {
    const raw = process.env.NEXT_PUBLIC_SUPABASE_URL
    const sanitized = sanitizeEnv(raw)
    console.error("Invalid NEXT_PUBLIC_SUPABASE_URL", {
      raw,
      sanitized,
      startsWithHttp: /^https?:\/\//i.test(sanitized),
      length: sanitized.length,
    })
    throw new Error("Invalid NEXT_PUBLIC_SUPABASE_URL")
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    )
  }

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        } catch {
        }
      },
    },
  })
}
