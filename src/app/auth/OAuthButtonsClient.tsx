"use client"

import { useState } from "react"

import { authClient } from "@/lib/auth-client"

type Props = {
  next: string
}

export default function OAuthButtonsClient(props: Props) {
  const [busy, setBusy] = useState<null | "google" | "github">(null)
  const [error, setError] = useState<string | null>(null)

  const begin = async (provider: "google" | "github") => {
    if (busy) return
    setBusy(provider)
    setError(null)
    try {
      const res = (await authClient.signIn.social({
        provider,
        callbackURL: props.next,
      })) as any

      if (res?.url && res?.redirect && typeof window !== "undefined") {
        window.location.href = String(res.url)
        return
      }

      setBusy(null)
    } catch (e) {
      console.error(e)
      setError(e instanceof Error ? e.message : String(e))
      setBusy(null)
    }
  }

  return (
    <div className="grid gap-2">
      {error ? (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
          {error}
        </div>
      ) : null}
      <button
        type="button"
        onClick={() => void begin("google")}
        disabled={busy !== null}
        className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent disabled:opacity-60"
      >
        {busy === "google" ? "Opening Google…" : "Continue with Google"}
      </button>
      <button
        type="button"
        onClick={() => void begin("github")}
        disabled={busy !== null}
        className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent disabled:opacity-60"
      >
        {busy === "github" ? "Opening GitHub…" : "Continue with GitHub"}
      </button>
    </div>
  )
}
