"use client"

import { useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"

type Tier = {
  key: "starter" | "plus" | "pro"
  title: string
  price: string
  subtitle: string
  badge?: string
  cta: string
  includes: string[]
}

const tiers: Tier[] = [
  {
    key: "starter",
    title: "Starter",
    price: "Free",
    subtitle: "For getting started",
    cta: "Start Free",
    includes: [
      "25 Slow Credits (reset every 2 weeks)",
      "Unlimited tab completions",
      "Unlimited inline edits",
      "Local AI (slow thinking)",
      "BYOK support",
    ],
  },
  {
    key: "plus",
    title: "Plus",
    price: "$10 / month",
    subtitle: "For serious builders",
    badge: "Most Popular",
    cta: "Upgrade to Plus",
    includes: [
      "150 Fast Credits / month (daily cap: 100)",
      "50 Slow Credits (reset every 2 weeks)",
      "Fast thinking enabled",
      "Priority execution",
      "BYOK support",
    ],
  },
  {
    key: "pro",
    title: "Pro",
    price: "$20 / month",
    subtitle: "For power users",
    cta: "Go Pro",
    includes: [
      "300 Fast Credits / month (daily cap: 150)",
      "150 Slow Credits (reset every 2 weeks)",
      "Reasoning + fast thinking",
      "Highest priority",
      "Advanced agents",
      "BYOK support",
    ],
  },
]

export default function PricingPage() {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const footnote = useMemo(() => {
    return "No hidden fees. No token math. One credit = one agent run."
  }, [])

  async function claim(plan: Tier["key"]) {
    setError(null)
    const res = await fetch("/api/plan/claim", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ plan }),
    })

    if (res.status === 401) {
      router.push("/login")
      return
    }

    if (!res.ok) {
      const json = (await res.json().catch(() => null)) as
        | { error?: string; details?: string }
        | null
      setError(json?.details || json?.error || "Failed to update plan")
      return
    }

    startTransition(() => router.push("/dashboard"))
  }

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="font-semibold tracking-tight">
            Pompora
          </a>
          <nav className="flex items-center gap-3">
            <a href="/login" className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent">
              Login
            </a>
            <a
              href="/signup"
              className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create account
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <div className="space-y-3">
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Pricing</h1>
          <div className="text-lg text-muted-foreground">
            Credits are simple and predictable.
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {tiers.map((tier) => (
            <section key={tier.key} className="rounded-xl border bg-card p-6 shadow-sm">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">{tier.subtitle}</div>
                  <div className="mt-1 text-2xl font-semibold tracking-tight">{tier.title}</div>
                </div>
                {tier.badge ? (
                  <div className="rounded-full bg-primary px-3 py-1 text-xs font-medium text-primary-foreground">
                    {tier.badge}
                  </div>
                ) : null}
              </div>

              <div className="mt-4 text-3xl font-semibold tracking-tight">{tier.price}</div>

              <div className="mt-6 space-y-2">
                <div className="text-sm font-medium">Includes</div>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {tier.includes.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={isPending}
                onClick={() => claim(tier.key)}
                className="mt-8 inline-flex h-11 w-full items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {tier.cta}
              </button>
            </section>
          ))}
        </div>

        {error ? <div className="mt-6 text-sm text-destructive">{error}</div> : null}

        <div className="mt-10 rounded-xl border bg-card p-6">
          <div className="text-sm font-medium">Pricing Footnote</div>
          <div className="mt-2 text-sm text-muted-foreground">{footnote}</div>
        </div>
      </main>
    </div>
  )
}
