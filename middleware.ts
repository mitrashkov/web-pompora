import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { getSessionCookie } from "better-auth/cookies"

import { hasTestLoginCookieValue, TEST_LOGIN_COOKIE } from "@/lib/test-login"

export async function middleware(request: NextRequest) {
  const isDashboard = request.nextUrl.pathname.startsWith("/dashboard")

  if (!isDashboard) {
    return NextResponse.next()
  }

  const sessionCookie = getSessionCookie(request, {
    cookiePrefix: "pompora",
  })
  const testLoginCookie = request.cookies.get(TEST_LOGIN_COOKIE)?.value

  if (hasTestLoginCookieValue(testLoginCookie)) {
    return NextResponse.next()
  }

  if (!sessionCookie) {
    const url = request.nextUrl.clone()
    url.pathname = "/login"
    url.searchParams.set("next", request.nextUrl.pathname)
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
}
