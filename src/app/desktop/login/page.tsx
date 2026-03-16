import { redirect } from "next/navigation"
import { headers } from "next/headers"

import DesktopLoginClient from "./DesktopLoginClient"
import { getAuth } from "@/lib/auth"

function isAllowedRedirect(raw: string) {
  const v = String(raw || "").trim()
  if (!v) return false

  let u: URL
  try {
    u = new URL(v)
  } catch {
    return false
  }

  if (u.protocol !== "http:") return false
  if (u.hostname !== "127.0.0.1" && u.hostname !== "localhost") return false
  if (u.pathname !== "/callback") return false
  return true
}

export default async function DesktopLoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams

  const redirectTo = typeof sp.redirect === "string" ? sp.redirect : ""
  const state = typeof sp.state === "string" ? sp.state : ""

  if (!isAllowedRedirect(redirectTo) || !state) {
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <div className="rounded-xl border bg-white p-6">
          <div className="text-base font-semibold">Invalid desktop login request</div>
          <div className="mt-2 text-sm text-muted-foreground">
            Please re-open login from the desktop app.
          </div>
        </div>
      </div>
    )
  }

  const auth = await getAuth()
  const session = (await auth.api.getSession({
    headers: await headers(),
  })) as any

  if (!session?.user) {
    const next = `/desktop/login?redirect=${redirectTo}&state=${state}`
    return (
      <div className="mx-auto max-w-xl px-6 py-16">
        <div className="rounded-xl border bg-white p-6">
          <div className="text-base font-semibold">Sign in to continue</div>
          <div className="mt-2 text-sm text-muted-foreground">
            You’ll sign in on pompora.dev, then we’ll return you to the desktop app.
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <a
              href={`/login?next=${encodeURIComponent(next)}`}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Login
            </a>
            <a
              href={`/signup?next=${encodeURIComponent(next)}`}
              className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent"
            >
              Create account
            </a>
          </div>
        </div>
      </div>
    )
  }

  return <DesktopLoginClient redirect={redirectTo} state={state} />
}
