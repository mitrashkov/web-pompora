"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"

const primaryButtonClass =
  "inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.62)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.82)] hover:text-[#201d1a] disabled:cursor-not-allowed disabled:opacity-45"

export default function RegenerateButton({
  hasKey,
}: {
  hasKey: boolean
}) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [revealed, setRevealed] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [name, setName] = useState("")

  async function regenerate() {
    setRevealed(null)
    setError(null)

    const res = await fetch("/api/api-keys/regenerate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: name.trim() || "Default key" }),
    })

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
      setModalOpen(false)
      startTransition(() => router.refresh())
      return
    }

    const revealJson = (await revealRes.json()) as { apiKey?: string }
    setRevealed(revealJson.apiKey || null)
    setName("")
    setModalOpen(false)
    startTransition(() => router.refresh())
  }

  return (
    <div className="space-y-4">
      <button
        type="button"
        onClick={() => {
          setError(null)
          setName("")
          setModalOpen(true)
        }}
        disabled={isPending}
        className={primaryButtonClass}
      >
        Generate new key
      </button>

      {error ? (
        <div className="border border-[#efcccc] bg-[rgba(255,240,240,0.72)] px-4 py-3 text-[0.92rem] text-[#b85a5a]">
          {error}
        </div>
      ) : null}

      {revealed ? (
        <div className="space-y-3 border border-[#e1d7ca] bg-[rgba(255,255,255,0.42)] px-4 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-[#8d8578]">
                New API key
              </div>
              <div className="mt-1 text-[0.92rem] text-[#6d665d]">Shown once. Copy it now.</div>
            </div>

            <button
              type="button"
              onClick={() => navigator.clipboard.writeText(revealed)}
              className="inline-flex h-10 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.56)] px-4 text-[0.88rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
            >
              Copy key
            </button>
          </div>

          <div className="overflow-x-auto border border-[#e4dacd] bg-[rgba(255,255,255,0.5)] px-4 py-3 font-mono text-[0.9rem] text-[#201d1a]">
            {revealed}
          </div>
        </div>
      ) : null}

      {modalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(24,20,16,0.22)] px-4">
          <div className="w-full max-w-[30rem] border border-[#ddd3c5] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] p-6 shadow-[0_18px_40px_rgba(74,52,22,0.1)]">
            <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
              Create API key
            </div>

            <h2 className="mt-4 text-[1.5rem] tracking-[-0.05em] text-[#201d1a]">
              Give this key a name
            </h2>

            <p className="mt-3 text-[0.98rem] leading-7 text-[#655f56]">
              Use a clear label like production, staging, or local development so you always know
              where this key is being used.
            </p>

            <label className="mt-5 block">
              <span className="mb-2 block text-[0.88rem] text-[#736d63]">Key name</span>
              <input
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Production"
                maxLength={64}
                className="h-12 w-full border border-[#d6cab9] bg-[rgba(255,255,255,0.64)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bba98e]"
                autoFocus
              />
            </label>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => regenerate()}
                disabled={isPending}
                className={primaryButtonClass}
              >
                Generate key
              </button>

              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="inline-flex h-11 items-center justify-center border border-[#d7cdbc] bg-[rgba(255,255,255,0.34)] px-4 text-[0.92rem] font-medium text-[#6a635a] transition hover:bg-[rgba(255,255,255,0.58)] hover:text-[#201d1a]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
