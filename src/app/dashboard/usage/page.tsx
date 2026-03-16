import { redirect } from "next/navigation"
import { Bricolage_Grotesque } from "next/font/google"

import { getCurrentUser } from "@/lib/session-user"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

import { getDashboardUsageData } from "@/app/dashboard/dashboard-data"
import { DashboardPageIntro, dashboardPanelClass } from "@/app/dashboard/dashboard-ui"

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600"],
})

type UsageRow = {
  period: string
  requests: number
  updated_at: string
}

function startOfUtcDay(date: Date) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()))
}

function formatDayKey(date: Date) {
  return date.toISOString().slice(0, 10)
}

function buildDailyUsageMap(rows: UsageRow[]) {
  const map = new Map<string, number>()

  for (const row of rows) {
    const key = formatDayKey(startOfUtcDay(new Date(row.updated_at)))
    map.set(key, (map.get(key) ?? 0) + Number(row.requests || 0))
  }

  return map
}

function buildHeatmap(dailyUsageMap: Map<string, number>, totalFallback: number) {
  const today = startOfUtcDay(new Date())
  const start = new Date(today)
  start.setUTCDate(today.getUTCDate() - 364)

  const alignedStart = new Date(start)
  alignedStart.setUTCDate(start.getUTCDate() - start.getUTCDay())

  const weeks: Array<Array<{ date: Date; value: number }>> = []
  const dates: Array<{ date: Date; value: number }> = []

  for (let i = 0; i < 371; i += 1) {
    const date = new Date(alignedStart)
    date.setUTCDate(alignedStart.getUTCDate() + i)

    const key = formatDayKey(date)
    let value = dailyUsageMap.get(key) ?? 0

    if (i === 370 && value === 0 && dailyUsageMap.size === 0) {
      value = totalFallback
    }

    dates.push({ date, value })
  }

  for (let i = 0; i < dates.length; i += 7) {
    weeks.push(dates.slice(i, i + 7))
  }

  return weeks
}

function buildLast30Days(dailyUsageMap: Map<string, number>, totalFallback: number) {
  const today = startOfUtcDay(new Date())
  const days: Array<{ value: number; dateLabel: string }> = []

  for (let i = 29; i >= 0; i -= 1) {
    const date = new Date(today)
    date.setUTCDate(today.getUTCDate() - i)
    const key = formatDayKey(date)
    let value = dailyUsageMap.get(key) ?? 0

    if (i === 0 && value === 0 && dailyUsageMap.size === 0) {
      value = totalFallback
    }

    days.push({
      dateLabel: date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      }),
      value,
    })
  }

  return days
}

function getHeatColor(value: number, maxValue: number) {
  if (value <= 0) return "#e5e7eb"
  if (value >= maxValue * 0.75) return "#2f6f44"
  if (value >= maxValue * 0.5) return "#4fa468"
  if (value >= maxValue * 0.25) return "#8bd89d"
  return "#ccefd1"
}

function getActivityStats(dailyUsageMap: Map<string, number>, totalFallback: number) {
  const today = startOfUtcDay(new Date())
  const start = new Date(today)
  start.setUTCDate(today.getUTCDate() - 364)

  const monthTotals = new Map<string, number>()
  const days: Array<{ date: Date; value: number }> = []

  for (let i = 0; i < 365; i += 1) {
    const date = new Date(start)
    date.setUTCDate(start.getUTCDate() + i)
    const key = formatDayKey(date)
    let value = dailyUsageMap.get(key) ?? 0

    if (i === 364 && value === 0 && dailyUsageMap.size === 0) {
      value = totalFallback
    }

    days.push({ date, value })

    const monthLabel = date.toLocaleString("en-US", { month: "long", timeZone: "UTC" })
    monthTotals.set(monthLabel, (monthTotals.get(monthLabel) ?? 0) + value)
  }

  const mostActiveMonth =
    Array.from(monthTotals.entries()).sort((a, b) => b[1] - a[1])[0]?.[0] ||
    today.toLocaleString("en-US", { month: "long", timeZone: "UTC" })

  const mostActiveDayEntry =
    [...days].sort((a, b) => b.value - a.value)[0] || { date: today, value: totalFallback }

  let longestStreak = 0
  let currentStreak = 0
  let running = 0

  for (const day of days) {
    if (day.value > 0) {
      running += 1
      longestStreak = Math.max(longestStreak, running)
    } else {
      running = 0
    }
  }

  for (let i = days.length - 1; i >= 0; i -= 1) {
    if (days[i].value > 0) {
      currentStreak += 1
    } else {
      break
    }
  }

  return {
    mostActiveMonth,
    mostActiveDay: mostActiveDayEntry.date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      timeZone: "UTC",
    }),
    longestStreak,
    currentStreak,
  }
}

function monthLabels(weeks: Array<Array<{ date: Date; value: number }>>) {
  const labels: Array<{ label: string; index: number }> = []

  weeks.forEach((week, index) => {
    const firstDate = week[0]?.date
    if (!firstDate) return
    const label = firstDate.toLocaleString("en-US", { month: "short", timeZone: "UTC" })
    if (index === 0 || labels[labels.length - 1]?.label !== label) {
      labels.push({ label, index })
    }
  })

  return labels
}

export default async function UsagePage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  const usage = await getDashboardUsageData(user.id as string)
  const totalUsage = usage.slow.used + (usage.fast?.usedMonth ?? 0)

  let usageRows: UsageRow[] = []
  try {
    if (user.id !== "test-user") {
      const admin = createSupabaseAdminClient()
      const yearAgo = new Date()
      yearAgo.setUTCDate(yearAgo.getUTCDate() - 365)

      const { data } = await admin
        .from("usage")
        .select("period, requests, updated_at")
        .eq("user_id", user.id)
        .gte("updated_at", yearAgo.toISOString())
        .order("updated_at", { ascending: true })

      usageRows = (data as UsageRow[] | null) ?? []
    }
  } catch {
  }

  const dailyUsageMap = buildDailyUsageMap(usageRows)
  const heatmap = buildHeatmap(dailyUsageMap, totalUsage)
  const last30Days = buildLast30Days(dailyUsageMap, totalUsage)
  const totalRequestsYear =
    Array.from(dailyUsageMap.values()).reduce((sum, value) => sum + value, 0) || totalUsage
  const contributionDays =
    Array.from(dailyUsageMap.values()).filter((value) => value > 0).length || 1
  const maxDayValue = Math.max(1, ...Array.from(dailyUsageMap.values()), totalUsage)
  const maxBarValue = Math.max(1, ...last30Days.map((day) => day.value))
  const monthlyLabels = monthLabels(heatmap)
  const activityStats = getActivityStats(dailyUsageMap, totalUsage)

  return (
    <div className="flex min-h-[calc(100vh-170px)] flex-col px-2">
      <DashboardPageIntro title="Overview / Usage" />

      <div className="flex flex-1 items-center justify-center py-8">
        <section
          className={`${dashboardPanelClass} w-full max-w-[68rem] border-[#e6dfd4] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] px-6 py-7 sm:px-8 sm:py-8`}
        >
          <div className="mx-auto w-full max-w-[60rem] space-y-8">
            <div className="space-y-2">
              <div className="text-center font-mono text-[0.85rem] uppercase tracking-[0.16em] text-[#8d8578]">
                Usage Overview
              </div>
              <div>
                <div className="text-[0.98rem] leading-6 text-[#6f6a62]">Total usage</div>
                <div className="mt-2 font-mono text-[2.35rem] tracking-[-0.06em] text-[#201d1a]">
                  {totalRequestsYear}
                </div>
              </div>
            </div>

            <section className="space-y-5 rounded-[18px] border border-[#e7dece] bg-[rgba(255,255,255,0.32)] px-4 py-4 sm:px-5">
              <div className="space-y-1">
                <h2
                  className={`${bricolageGrotesque.className} text-[1.45rem] font-semibold tracking-[-0.05em] text-[#201d1a]`}
                >
                  {totalRequestsYear} requests used in the last year
                </h2>
                <p className="text-[0.94rem] leading-6 text-[#8d8578]">
                  {contributionDays} day{contributionDays === 1 ? "" : "s"} with activity in the last 12 months
                </p>
              </div>

              <div className="space-y-4">
                <div className="overflow-x-auto">
                  <div className="mx-auto w-full max-w-[56rem]">
                    <div className="mb-2 grid grid-cols-[32px_1fr] gap-2 text-[0.85rem] text-[#5d5850]">
                      <div />
                      <div className="relative h-5">
                        {monthlyLabels.map((month) => (
                          <span
                            key={`${month.label}-${month.index}`}
                            className="absolute top-0"
                            style={{ left: `${month.index * 16}px` }}
                          >
                            {month.label}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="grid grid-cols-[32px_1fr] gap-2">
                      <div className="grid grid-rows-7 gap-px pt-px text-[0.85rem] leading-[15px] text-[#5d5850]">
                        <span />
                        <span>M</span>
                        <span />
                        <span>W</span>
                        <span />
                        <span>F</span>
                        <span />
                      </div>

                      <div className="grid grid-flow-col auto-cols-[14px] gap-[2px]">
                        {heatmap.map((week, weekIndex) => (
                          <div key={`week-${weekIndex}`} className="grid grid-rows-7 gap-px">
                            {week.map((day) => (
                              <span
                                key={day.date.toISOString()}
                                title={`${day.date.toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                  timeZone: "UTC",
                                })}: ${day.value} requests`}
                                className="h-[14px] w-[14px] rounded-[2px] border border-[rgba(128,117,95,0.05)]"
                                style={{ backgroundColor: getHeatColor(day.value, maxDayValue) }}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-[#e3dbcf] pt-4">
                  <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                      <div>
                        <div className="text-[0.82rem] text-[#7a7368]">Most Active Month</div>
                        <div className="mt-1 text-[1.2rem] font-semibold tracking-[-0.04em] text-[#201d1a]">
                          {activityStats.mostActiveMonth}
                        </div>
                      </div>
                      <div>
                        <div className="text-[0.82rem] text-[#7a7368]">Most Active Day</div>
                        <div className="mt-1 text-[1.2rem] font-semibold tracking-[-0.04em] text-[#201d1a]">
                          {activityStats.mostActiveDay}
                        </div>
                      </div>
                      <div>
                        <div className="text-[0.82rem] text-[#7a7368]">Longest Streak</div>
                        <div className="mt-1 text-[1.2rem] font-semibold tracking-[-0.04em] text-[#201d1a]">
                          {activityStats.longestStreak}d
                        </div>
                      </div>
                      <div>
                        <div className="text-[0.82rem] text-[#7a7368]">Current Streak</div>
                        <div className="mt-1 text-[1.2rem] font-semibold tracking-[-0.04em] text-[#201d1a]">
                          {activityStats.currentStreak}d
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2 text-[0.82rem] text-[#5f5a52]">
                      <span>Fewer</span>
                      {[0, 0.25, 0.5, 0.75, 1].map((step) => (
                        <span
                          key={step}
                          className="h-[11px] w-[11px] rounded-[2px] border border-[rgba(128,117,95,0.05)]"
                          style={{ backgroundColor: getHeatColor(maxDayValue * step, maxDayValue) }}
                        />
                      ))}
                      <span>More</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="space-y-5 border-t border-[#e3dbcf] pt-7">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div>
                  <div className="text-[0.98rem] leading-6 text-[#5f5a52]">
                    Activity trend in the last 30 days
                  </div>
                  <div className="mt-3 font-mono text-[2.3rem] tracking-[-0.06em] text-[#201d1a]">
                    {last30Days.reduce((sum, day) => sum + day.value, 0)}
                  </div>
                </div>

                <div className="inline-flex border border-[#d9d1c5] bg-[rgba(208,218,232,0.28)] p-[3px]">
                  <span className="bg-[#d9ebfb] px-4 py-2 font-mono text-[0.82rem] uppercase tracking-[0.14em] text-[#2b3e57]">
                    Usage
                  </span>
                  <span className="px-4 py-2 font-mono text-[0.82rem] uppercase tracking-[0.14em] text-[#6f7683]">
                    30D
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-[42px_1fr] gap-3">
                <div className="grid grid-rows-4 items-end text-[0.92rem] text-[#6f6a62]">
                  <span>{maxBarValue}</span>
                  <span>{Math.round(maxBarValue * 0.66)}</span>
                  <span>{Math.round(maxBarValue * 0.33)}</span>
                  <span>0</span>
                </div>

                <div className="space-y-2">
                  <div className="relative flex h-[180px] items-end gap-[6px] border-l border-b border-[#2a2723] px-3 pb-1">
                    {last30Days.map((day) => (
                      <span
                        key={day.dateLabel}
                        title={`${day.dateLabel}: ${day.value} requests`}
                        className="w-full bg-[#c7d7f4]"
                        style={{
                          height: `${Math.max(2, (day.value / maxBarValue) * 100)}%`,
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between px-3 font-mono text-[0.92rem] text-[#6f6a62]">
                    <span>{last30Days[0]?.dateLabel}</span>
                    <span>{last30Days[last30Days.length - 1]?.dateLabel}</span>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </div>
  )
}
