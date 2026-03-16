"use client"

import { useEffect, useState } from "react"

type Props = {
  redirect: string
  state: string
}

export default function DesktopLoginClient(props: Props) {
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let canceled = false

    ;(async () => {
      try {
        const res = await fetch("/api/desktop/key", { method: "POST" })
        const json = (await res.json().catch(() => null)) as any
        if (!res.ok) {
          throw new Error(String(json?.error || `request_failed_${res.status}`))
        }

        const apiKey = String(json?.apiKey || "")
        if (!apiKey) throw new Error("missing_api_key")

        const plan = String(json?.plan || "starter")
        const email = String(json?.email || "")
        const userId = String(json?.userId || "")
        const avatarUrl = String(json?.avatarUrl || "")
        const firstName = String(json?.firstName || "")
        const lastName = String(json?.lastName || "")

        if (canceled) return

        const target = new URL(props.redirect)
        target.searchParams.set("state", props.state)
        target.searchParams.set("apiKey", apiKey)
        target.searchParams.set("plan", plan)
        if (email) target.searchParams.set("email", email)
        if (userId) target.searchParams.set("userId", userId)
        if (avatarUrl) target.searchParams.set("avatarUrl", avatarUrl)
        if (firstName) target.searchParams.set("firstName", firstName)
        if (lastName) target.searchParams.set("lastName", lastName)

        window.location.replace(target.toString())
      } catch (e) {
        if (canceled) return
        setError(String(e))
      }
    })()

    return () => {
      canceled = true
    }
  }, [props.redirect, props.state])

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <div className="rounded-xl border bg-white p-6">
        <div className="text-base font-semibold">Signing you into the desktop app…</div>
        <div className="mt-2 text-sm text-muted-foreground">
          Please keep this tab open for a second.
        </div>
        {error ? (
          <div className="mt-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
            {error}
          </div>
        ) : null}
      </div>
    </div>
  )
}
