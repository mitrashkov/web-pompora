import Link from "next/link"
import { redirect } from "next/navigation"
import { Bricolage_Grotesque } from "next/font/google"

import { getCurrentUser } from "@/lib/session-user"
import { getPlanEntitlements } from "@/lib/credits"

import { formatPlan, getDashboardUsageData } from "@/app/dashboard/dashboard-data"
import { DashboardPageIntro, dashboardPanelClass } from "@/app/dashboard/dashboard-ui"

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600"],
})

const planTiers = [
  {
    name: "Starter",
    eyebrow: "Essential",
    summary: "For individual workspaces getting started with premium workflows.",
    slowLabel: "25 prompt credits / biweekly",
    fastLabel: "No add-on pool",
    dailyLabel: "No fast daily cap",
  },
  {
    name: "Plus",
    eyebrow: "Balanced",
    summary: "A more generous monthly allowance for regular day-to-day usage.",
    slowLabel: "50 prompt credits / biweekly",
    fastLabel: "150 add-on credits / month",
    dailyLabel: "100 fast credits / day",
  },
  {
    name: "Pro",
    eyebrow: "Advanced",
    summary: "High-volume access with stronger monthly and daily capacity.",
    slowLabel: "150 prompt credits / biweekly",
    fastLabel: "300 add-on credits / month",
    dailyLabel: "150 fast credits / day",
  },
]

function formatEntitlement(value: number, label: string) {
  if (value <= 0) {
    return "Not included"
  }

  return `${value.toLocaleString()} ${label}`
}

function usageRatio(used: number, limit: number) {
  if (limit <= 0) {
    return 0
  }

  return Math.min(100, (used / limit) * 100)
}

export default async function PlanPage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  const usage = await getDashboardUsageData(user.id as string)
  const currentPlan = formatPlan(usage.plan)
  const entitlements = getPlanEntitlements(usage.plan)
  const currentPlanKey = String(usage.plan || "starter").toLowerCase()

  const promptProgress = usageRatio(usage.slow.used, usage.slow.limit)
  const addOnProgress = usage.fast
    ? usageRatio(usage.fast.usedMonth, usage.fast.limitMonth)
    : 0
  const dailyProgress = usage.fast
    ? usageRatio(usage.fast.usedDay, usage.fast.dailyCap)
    : 0

  return (
    <div className="flex min-h-[calc(100vh-170px)] flex-col px-2">
      <DashboardPageIntro title="Overview / Plan" />

      <div className="flex flex-1 items-center justify-center py-8">
        <section
          className={`${dashboardPanelClass} w-full max-w-[76rem] border-[#e6dfd4] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] px-6 py-7 sm:px-8 sm:py-8`}
        >
          <div className="mx-auto w-full max-w-[68rem] space-y-8">
            <div className="text-center">
              <div className="font-mono text-[0.85rem] uppercase tracking-[0.16em] text-[#8d8578]">
                Plan Overview
              </div>
            </div>

            <section className="grid gap-5">
              <div className="border border-[#e7dece] bg-[rgba(255,255,255,0.32)] px-6 py-6 sm:px-7">
                <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
                  <div className="max-w-2xl space-y-4">
                    <div className="inline-flex border border-[#dfd3c3] bg-[rgba(255,255,255,0.48)] px-3 py-2 font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
                      Active workspace plan
                    </div>

                    <div className="space-y-3">
                      <h1
                        className={`${bricolageGrotesque.className} text-[2.55rem] font-semibold tracking-[-0.06em] text-[#201d1a] sm:text-[3rem]`}
                      >
                        {currentPlan}
                      </h1>
                      <p className="max-w-xl text-[1rem] leading-7 text-[#625d56]">
                        Your workspace is active and ready to use. Credits refresh automatically
                        with each billing period, so you always know what is available right now.
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/pricing"
                    className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-5 text-[0.95rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.78)] hover:text-[#201d1a]"
                  >
                    Manage plan
                  </Link>
                </div>
              </div>

              <div className="space-y-3 border border-[#e7dece] bg-[rgba(255,255,255,0.24)] px-5 py-5">
                <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Included in your plan
                </div>

                <div className="space-y-3">
                  {[
                    {
                      label: "Prompt credits",
                      value: formatEntitlement(entitlements.slowCreditsPerBiweek, "per biweekly cycle"),
                    },
                    {
                      label: "Add-on credits",
                      value: formatEntitlement(entitlements.fastCreditsPerMonth, "per month"),
                    },
                    {
                      label: "Daily fast cap",
                      value: formatEntitlement(entitlements.fastDailyCap, "per day"),
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="flex items-center justify-between gap-5 border-b border-[#e8dfd2] pb-3 last:border-b-0 last:pb-0"
                    >
                      <span className="text-[0.95rem] text-[#736d63]">{item.label}</span>
                      <span className="text-right text-[0.96rem] font-medium text-[#201d1a]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="grid gap-4 lg:grid-cols-3">
              <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.26)] px-5 py-5">
                <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Prompt credits
                </div>
                <div className="mt-3 text-[1.9rem] tracking-[-0.06em] text-[#201d1a]">
                  {usage.slow.remaining}
                </div>
                <div className="mt-1 text-[0.95rem] text-[#6f6a62]">
                  {usage.slow.used} of {usage.slow.limit} used this cycle
                </div>
                <div className="mt-4 h-[6px] bg-[#ddd7cd]">
                  <div className="h-[6px] bg-[#7ecfb8]" style={{ width: `${promptProgress}%` }} />
                </div>
              </article>

              <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.26)] px-5 py-5">
                <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Add-on pool
                </div>
                <div className="mt-3 text-[1.9rem] tracking-[-0.06em] text-[#201d1a]">
                  {usage.fast ? usage.fast.remainingMonth : 0}
                </div>
                <div className="mt-1 text-[0.95rem] text-[#6f6a62]">
                  {usage.fast
                    ? `${usage.fast.usedMonth} of ${usage.fast.limitMonth} used this month`
                    : "Not available on this plan"}
                </div>
                <div className="mt-4 h-[6px] bg-[#ddd7cd]">
                  <div className="h-[6px] bg-[#9fd6f4]" style={{ width: `${addOnProgress}%` }} />
                </div>
              </article>

              <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.26)] px-5 py-5">
                <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Daily fast cap
                </div>
                <div className="mt-3 text-[1.9rem] tracking-[-0.06em] text-[#201d1a]">
                  {usage.fast ? usage.fast.remainingDay : 0}
                </div>
                <div className="mt-1 text-[0.95rem] text-[#6f6a62]">
                  {usage.fast
                    ? `${usage.fast.usedDay} of ${usage.fast.dailyCap} used today`
                    : "No daily fast allocation included"}
                </div>
                <div className="mt-4 h-[6px] bg-[#ddd7cd]">
                  <div className="h-[6px] bg-[#d6c18b]" style={{ width: `${dailyProgress}%` }} />
                </div>
              </article>
            </section>

            <section className="space-y-4 border-t border-[#e3dbcf] pt-7">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
                    Compare plans
                  </div>
                  <div className="mt-2 max-w-2xl text-[1rem] leading-7 text-[#625d56]">
                    A simple overview of what changes as your workspace grows. Your current plan is
                    highlighted below.
                  </div>
                </div>

                <Link
                  href="/pricing"
                  className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.44)] px-5 text-[0.95rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.72)] hover:text-[#201d1a]"
                >
                  View pricing
                </Link>
              </div>

              <div className="grid gap-4 xl:grid-cols-3">
                {planTiers.map((tier) => {
                  const isCurrent = currentPlanKey === tier.name.toLowerCase()

                  return (
                    <article
                      key={tier.name}
                      className={`border px-5 py-5 transition ${
                        isCurrent
                          ? "border-[#d7c7ae] bg-[rgba(255,255,255,0.48)] shadow-[0_10px_24px_rgba(74,52,22,0.05)]"
                          : "border-[#e6ddd1] bg-[rgba(255,255,255,0.22)]"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-[#8d8578]">
                            {tier.eyebrow}
                          </div>
                          <h2
                            className={`${bricolageGrotesque.className} mt-3 text-[1.7rem] font-semibold tracking-[-0.05em] text-[#201d1a]`}
                          >
                            {tier.name}
                          </h2>
                        </div>

                        {isCurrent ? (
                          <span className="border border-[#d6cab9] bg-[rgba(255,255,255,0.62)] px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-[#5e5850]">
                            Current
                          </span>
                        ) : null}
                      </div>

                      <p className="mt-4 min-h-[72px] text-[0.96rem] leading-6 text-[#676157]">
                        {tier.summary}
                      </p>

                      <div className="mt-5 space-y-3 border-t border-[#e6ddd1] pt-4 text-[0.95rem] text-[#2d2925]">
                        <div>{tier.slowLabel}</div>
                        <div>{tier.fastLabel}</div>
                        <div>{tier.dailyLabel}</div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          </div>
        </section>
      </div>
    </div>
  )
}
