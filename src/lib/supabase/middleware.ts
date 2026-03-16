import { createServerClient } from "@supabase/ssr"
import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

function sanitizeEnv(value: string | undefined) {
  const v = (value || "").trim()
  return v.replace(/^['"]|['"]$/g, "")
}

function sanitizeSupabaseUrl(value: string | undefined) {
  const v = sanitizeEnv(value)
  if (!v) return ""
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`
  // eslint-disable-next-line no-new
  new URL(withScheme)
  return withScheme
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  })

  let supabaseUrl = ""
  let supabaseAnonKey = ""

  try {
    supabaseUrl = sanitizeSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL)
    supabaseAnonKey = sanitizeEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  } catch {
    return { response: supabaseResponse, user: null }
  }

  if (!supabaseUrl || !supabaseAnonKey) {
    return { response: supabaseResponse, user: null }
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll()
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            supabaseResponse.cookies.set(name, value, options)
          })
        } catch {
        }
      },
    },
  })

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    return { response: supabaseResponse, user }
  } catch {
    return { response: supabaseResponse, user: null }
  }
}
