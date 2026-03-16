"use client"

import { useEffect, useState, useTransition } from "react"

export type ApiKeyListRow = {
  name: string
  plan: string
  key_last4: string
  created_at: string
  last_used: string | null
  status?: "active" | "revoked"
}

function formatPlan(value: string) {
  const normalized = (value || "starter").replace(/[_-]+/g, " ")
  return normalized.charAt(0).toUpperCase() + normalized.slice(1)
}

function formatDate(value: string | null) {
  if (!value) return "Never"
  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function maskApiKeyFromLast4(last4: string) {
  return `pompora_live_sk-************${last4}`
}

export default function ApiKeyListSection({
  initialRows,
}: {
  initialRows: ApiKeyListRow[]
}) {
  const [rows, setRows] = useState<ApiKeyListRow[]>(initialRows)
  const [error, setError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setRows(initialRows)
  }, [initialRows])

  async function revoke(row: ApiKeyListRow) {
    setError(null)
    const res = await fetch("/api/api-keys/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key_last4: row.key_last4,
        created_at: row.created_at,
        mode: "revoke",
      }),
    })

    if (!res.ok) {
      const json = (await res.json().catch(() => null)) as
        | { error?: string; details?: string }
        | null
      setError(json?.details || json?.error || "Failed to revoke API key")
      return
    }

    startTransition(() => {
      setRows((current) =>
        current.map((item) =>
          item.key_last4 === row.key_last4 && item.created_at === row.created_at
            ? { ...item, status: "revoked" }
            : item
        )
      )
    })
  }

  async function remove(row: ApiKeyListRow) {
    setError(null)
    const res = await fetch("/api/api-keys/manage", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        key_last4: row.key_last4,
        created_at: row.created_at,
        mode: "delete",
      }),
    })

    if (!res.ok) {
      const json = (await res.json().catch(() => null)) as
        | { error?: string; details?: string }
        | null
      setError(json?.details || json?.error || "Failed to delete API key")
      return
    }

    startTransition(() => {
      setRows((current) =>
        current.filter(
          (item) => !(item.key_last4 === row.key_last4 && item.created_at === row.created_at)
        )
      )
    })
  }

  if (!rows.length) {
    return (
      <div className="border border-dashed border-[#ddd4c6] bg-[rgba(255,255,255,0.3)] px-5 py-8 text-center">
        <div className="font-mono text-[0.74rem] uppercase tracking-[0.16em] text-[#8d8578]">
          No keys yet
        </div>
        <div className="mt-3 text-[1rem] leading-7 text-[#645f57]">
          Generate your first API key above to start making authenticated server-side requests.
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="hidden grid-cols-[1.1fr_0.75fr_0.95fr_0.95fr_0.7fr_0.75fr] border-b border-[#e6ddd1] px-1 pb-3 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-[#8d8578] md:grid">
        <span>Name</span>
        <span>Plan</span>
        <span>Created</span>
        <span>Last used</span>
        <span>Status</span>
        <span className="text-right">Action</span>
      </div>

      <div className="hidden md:block">
        {rows.map((row) => {
          const revoked = row.status === "revoked"
          return (
            <div
              key={`${row.key_last4}-${row.created_at}`}
              className="grid grid-cols-[1.1fr_0.75fr_0.95fr_0.95fr_0.7fr_0.75fr] items-center border-b border-[#ece3d7] px-1 py-4 text-[0.95rem] text-[#2e2a26] last:border-b-0"
            >
              <span>{row.name || "Default key"}</span>
              <span>{formatPlan(row.plan)}</span>
              <span>{formatDate(row.created_at)}</span>
              <span>{formatDate(row.last_used)}</span>
              <span
                className={`inline-flex w-fit border px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] ${
                  revoked
                    ? "border-[#e5c8c8] bg-[rgba(255,245,245,0.65)] text-[rgb(244,98,98)]"
                    : "border-[#ddd4c6] bg-[rgba(255,255,255,0.48)] text-[#5c564e]"
                }`}
              >
                {revoked ? "Revoked" : "Active"}
              </span>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => (revoked ? remove(row) : revoke(row))}
                  disabled={isPending}
                  className={`inline-flex h-10 items-center justify-center border px-4 text-[0.88rem] font-medium transition disabled:cursor-not-allowed disabled:opacity-45 ${
                    revoked
                      ? "border-[#d7cdbc] bg-[rgba(255,255,255,0.4)] text-[#6a635a] hover:bg-[rgba(255,255,255,0.62)] hover:text-[#201d1a]"
                      : "border-[#dfcdc8] bg-[rgba(255,255,255,0.4)] text-[#6a5f58] hover:border-[#e0bbbb] hover:bg-[rgba(255,245,245,0.78)] hover:text-[rgb(244,98,98)]"
                  }`}
                >
                  {revoked ? "Delete" : "Revoke"}
                </button>
              </div>
            </div>
          )
        })}
      </div>

      <div className="space-y-4 md:hidden">
        {rows.map((row) => {
          const revoked = row.status === "revoked"
          return (
            <article
              key={`${row.key_last4}-${row.created_at}`}
              className="border border-[#e6ddd1] bg-[rgba(255,255,255,0.36)] px-4 py-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-[1rem] text-[#201d1a]">{row.name || "Default key"}</div>
                  <div className="mt-1 text-[0.9rem] text-[#6c665d]">
                    {maskApiKeyFromLast4(row.key_last4)}
                  </div>
                </div>
                <span
                  className={`inline-flex border px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] ${
                    revoked
                      ? "border-[#e5c8c8] bg-[rgba(255,245,245,0.65)] text-[rgb(244,98,98)]"
                      : "border-[#ddd4c6] bg-[rgba(255,255,255,0.48)] text-[#5c564e]"
                  }`}
                >
                  {revoked ? "Revoked" : "Active"}
                </span>
              </div>

              <div className="mt-4 grid gap-3 text-[0.92rem] text-[#514b44]">
                <div className="flex items-center justify-between gap-4">
                  <span>Plan</span>
                  <span>{formatPlan(row.plan)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Created</span>
                  <span>{formatDate(row.created_at)}</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <span>Last used</span>
                  <span>{formatDate(row.last_used)}</span>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={() => (revoked ? remove(row) : revoke(row))}
                  disabled={isPending}
                  className={`inline-flex h-10 items-center justify-center border px-4 text-[0.88rem] font-medium transition disabled:cursor-not-allowed disabled:opacity-45 ${
                    revoked
                      ? "border-[#d7cdbc] bg-[rgba(255,255,255,0.4)] text-[#6a635a] hover:bg-[rgba(255,255,255,0.62)] hover:text-[#201d1a]"
                      : "border-[#dfcdc8] bg-[rgba(255,255,255,0.4)] text-[#6a5f58] hover:border-[#e0bbbb] hover:bg-[rgba(255,245,245,0.78)] hover:text-[rgb(244,98,98)]"
                  }`}
                >
                  {revoked ? "Delete" : "Revoke"}
                </button>
              </div>
            </article>
          )
        })}
      </div>

      {error ? <div className="text-[0.84rem] text-[rgb(244,98,98)]">{error}</div> : null}
    </div>
  )
}
