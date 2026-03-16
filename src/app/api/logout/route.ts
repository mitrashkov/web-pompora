import { NextResponse } from "next/server"

import { getAuth } from "@/lib/auth"
import { TEST_LOGIN_COOKIE } from "@/lib/test-login"

export async function POST(request: Request) {
  const url = new URL(request.url)
  const redirectTo = new URL("/", url.origin)

  try {
    const auth = await getAuth()
    await auth.api.signOut({ headers: request.headers })
  } catch {
  }

  const response = NextResponse.redirect(redirectTo, { status: 303 })
  response.cookies.delete(TEST_LOGIN_COOKIE)

  return response
}
