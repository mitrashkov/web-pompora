import { cookies, headers } from "next/headers"

import { getAuth } from "@/lib/auth"
import { createTestUser, hasTestLoginCookieValue, TEST_LOGIN_COOKIE } from "@/lib/test-login"

export async function getCurrentUser() {
  const cookieStore = await cookies()
  const testLoginValue = cookieStore.get(TEST_LOGIN_COOKIE)?.value

  if (hasTestLoginCookieValue(testLoginValue)) {
    return createTestUser()
  }

  try {
    const auth = await getAuth()
    const session = (await auth.api.getSession({
      headers: await headers(),
    })) as any

    return (session?.user as any) ?? null
  } catch {
    return null
  }
}
