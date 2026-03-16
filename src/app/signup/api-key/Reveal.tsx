"use client"

import { useEffect, useState } from "react"

export default function Reveal() {
  const [apiKey, setApiKey] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    async function run() {
      const res = await fetch("/api/api-keys/reveal", { cache: "no-store" })
      if (!res.ok) {
        if (!cancelled) setError("No API key to reveal")
        return
      }
      const json = (await res.json()) as { apiKey?: string }
      if (!cancelled) setApiKey(json.apiKey || null)
    }

    run()

    return () => {
      cancelled = true
    }
  }, [])

  if (error) {
    return <div className="text-sm text-muted-foreground">{error}</div>
  }

  if (!apiKey) {
    return <div className="text-sm text-muted-foreground">Loading…</div>
  }

  return (
    <div className="space-y-3">
      <div className="text-sm font-medium">Your Pompora API key (shown once)</div>
      <div className="rounded-md border bg-background px-3 py-2 font-mono text-sm">
        {apiKey}
      </div>
      <div className="text-sm text-muted-foreground">
        Copy it now and store it somewhere safe. You won’t be able to see this exact key
        again.
      </div>
    </div>
  )
}
