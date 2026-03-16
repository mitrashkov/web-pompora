import { redirect } from "next/navigation"
import { Bricolage_Grotesque } from "next/font/google"

import { getCurrentUser } from "@/lib/session-user"

import { getDashboardUsageData } from "@/app/dashboard/dashboard-data"
import { DashboardPageIntro, dashboardPanelClass } from "@/app/dashboard/dashboard-ui"

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600"],
})

function CreditMeter({
  title,
  used,
  total,
  left,
  description,
  accentWidth,
}: {
  title: string
  used: string
  total: string
  left: string
  description: string
  accentWidth: string
}) {
  return (
    <section className="space-y-3">
      <div className="flex items-start justify-between gap-6">
        <div>
          <h2
            className={`${bricolageGrotesque.className} text-[1.55rem] font-semibold tracking-[-0.05em] text-[#201d1a]`}
          >
            {title}
          </h2>
          <div className="mt-2 font-mono text-[0.98rem] text-[#201d1a]">
            <span>{used}</span>
            <span className="px-2 text-[#8f897f]">/</span>
            <span>{total}</span>
            <span className="ml-2 text-[#6f6a62]">used</span>
          </div>
        </div>

        <div className="pt-1 text-right">
          <div className="font-mono text-[1rem] text-[#201d1a]">{left} left</div>
          <div className="mt-1 text-[0.92rem] text-[#8d8578]">Usage since Mar 15, 2026</div>
        </div>
      </div>

      <div>
        <p className="mb-3 max-w-4xl text-[0.98rem] leading-6 text-[#8d8578]">{description}</p>
        <div className="h-2 bg-[#ddd7cd]">
          <div className="h-2 bg-[#74d2be]" style={{ width: accentWidth }} />
        </div>
      </div>
    </section>
  )
}

export default async function CreditsPage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  const usage = await getDashboardUsageData(user.id as string)

  const userPromptUsed = usage.slow.used.toFixed(2)
  const userPromptTotal = usage.slow.limit.toFixed(2)
  const userPromptLeft = usage.slow.remaining.toFixed(2)
  const userPromptWidth = `${Math.min(100, (usage.slow.used / Math.max(usage.slow.limit, 1)) * 100)}%`

  const addOnUsed = usage.fast ? usage.fast.usedMonth.toFixed(2) : "0.00"
  const addOnTotal = usage.fast ? usage.fast.limitMonth.toFixed(2) : "0.00"
  const addOnLeft = usage.fast ? usage.fast.remainingMonth.toFixed(2) : "0.00"
  const addOnWidth = usage.fast
    ? `${Math.min(100, (usage.fast.usedMonth / Math.max(usage.fast.limitMonth, 1)) * 100)}%`
    : "0%"

  return (
    <div className="flex min-h-[calc(100vh-170px)] flex-col px-2">
      <DashboardPageIntro title="Overview / Credits" />

      <div className="flex flex-1 items-center justify-center py-8">
        <section
          className={`${dashboardPanelClass} w-full max-w-[84rem] border-[#e6dfd4] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] px-6 py-7 sm:px-8 sm:py-8`}
        >
          <div className="mx-auto w-full max-w-[77rem] space-y-8">
            <div className="text-center">
              <div className="font-mono text-[0.85rem] uppercase tracking-[0.16em] text-[#8d8578]">
                Credit Overview
              </div>
            </div>

            <CreditMeter
              title="User Prompt credits"
              used={userPromptUsed}
              total={userPromptTotal}
              left={userPromptLeft}
              description="Using premium workflows in Pompora costs a certain amount of prompt credits per message."
              accentWidth={userPromptWidth}
            />

            <CreditMeter
              title="Add-on prompt credits"
              used={addOnUsed}
              total={addOnTotal}
              left={addOnLeft}
              description="Used after prompt credits are exhausted. Unused add-on credits roll over."
              accentWidth={addOnWidth}
            />

            <div className="flex flex-col gap-5 border-t border-[#e3dbcf] pt-6 lg:flex-row lg:items-center lg:justify-between">
              <p className="max-w-3xl text-[0.98rem] leading-6 text-[#5f5a52]">
                Once the usage limit is reached, Pompora can continue to be used with the base model.
                To continue using premium models, upgrade your plan or purchase add-on credits.
              </p>

              <a
                href="/pricing"
                className="inline-flex h-11 items-center justify-center border border-[#cfc5b7] bg-[rgba(255,255,255,0.34)] px-5 text-[0.98rem] font-medium text-[#8c867d] transition hover:bg-[rgba(255,255,255,0.55)] hover:text-[#5d5850]"
              >
                Upgrade Plan
              </a>
            </div>

            <a
              href="https://pompora.dev/referrals"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-3 text-[0.98rem] text-[#3f3a34] transition hover:translate-x-[2px] hover:text-[#1f1d1a]"
            >
              <span className="inline-flex h-5 w-5 items-center justify-center text-[#6e675f]">+</span>
              <span>Refer a friend to get 150 free fast credits</span>
              <span aria-hidden="true">›</span>
            </a>
          </div>
        </section>
      </div>
    </div>
  )
}
