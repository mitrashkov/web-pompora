"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"

type Props = {
  configured: boolean
}

export default function ByokForm({ configured }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [apiKey, setApiKey] = useState("")
  const canSave = apiKey.trim().length > 0

  const statusText = useMemo(() => {
    if (configured) return "Configured"
    return "Not configured"
  }, [configured])

  async function save() {
    const res = await fetch("/api/settings/byok", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ api_key: apiKey }),
    })

    if (!res.ok) return
    setApiKey("")
    startTransition(() => router.refresh())
  }

  async function remove() {
    const res = await fetch("/api/settings/byok", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ action: "remove" }),
    })

    if (!res.ok) return
    startTransition(() => router.refresh())
  }

  return (
    <div className="mt-3 space-y-3">
      <div className="text-sm text-muted-foreground">Status: {statusText}</div>

      <div className="space-y-2">
        <label className="block text-sm font-medium">BYOK</label>
        <input
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          placeholder="Paste your API key"
          type="password"
          className="w-full rounded-md border bg-background px-3 py-2 text-sm"
          autoComplete="off"
        />
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => save()}
            disabled={!canSave || isPending}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
          >
            Save
          </button>
          <button
            type="button"
            onClick={() => remove()}
            disabled={!configured || isPending}
            className="rounded-md border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50"
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  )
}
