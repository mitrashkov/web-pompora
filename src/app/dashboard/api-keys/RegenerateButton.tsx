"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

export default function RegenerateButton({ hasKey }: { hasKey: boolean }) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [revealed, setRevealed] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  async function regenerate() {
    setRevealed(null)
    setError(null)
    const res = await fetch("/api/api-keys/regenerate", { method: "POST" })
    if (!res.ok) {
      const json = (await res
        .json()
        .catch(() => null)) as
        | { error?: string; details?: string }
        | null
      setError(json?.details || json?.error || "Failed to generate API key")
      return
    }

    const revealRes = await fetch("/api/api-keys/reveal", { cache: "no-store" })
    if (!revealRes.ok) {
      setError("API key generated, but could not be revealed")
      startTransition(() => router.refresh())
      return
    }

    const revealJson = (await revealRes.json()) as { apiKey?: string }
    setRevealed(revealJson.apiKey || null)
    startTransition(() => router.refresh())
  }

  async function revoke() {
    setRevealed(null)
    setError(null)
    const res = await fetch("/api/api-keys/revoke", { method: "POST" })
    if (!res.ok) {
      const json = (await res
        .json()
        .catch(() => null)) as
        | { error?: string; details?: string }
        | null
      setError(json?.details || json?.error || "Failed to revoke API key")
      return
    }

    startTransition(() => router.refresh())
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => regenerate()}
          disabled={isPending}
          className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
        >
          {hasKey ? "Regenerate Key" : "Generate Key"}
        </button>
        <button
          type="button"
          onClick={() => revoke()}
          disabled={!hasKey || isPending}
          className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
        >
          Revoke Key
        </button>
      </div>

      {error ? <div className="text-sm text-destructive">{error}</div> : null}

      {revealed ? (
        <div className="space-y-2">
          <div className="text-sm font-medium">New API key (shown once)</div>
          <div className="rounded-md border bg-background px-3 py-2 font-mono text-sm">
            {revealed}
          </div>
          <button
            type="button"
            onClick={() => navigator.clipboard.writeText(revealed)}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Copy
          </button>
        </div>
      ) : null}
    </div>
  )
}
