import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { Bricolage_Grotesque } from "next/font/google"

import ApiKeyListSection, { type ApiKeyListRow } from "@/app/dashboard/api-keys/ApiKeyListSection"
import RegenerateButton from "@/app/dashboard/api-keys/RegenerateButton"
import { formatPlan, getDashboardUsageData } from "@/app/dashboard/dashboard-data"
import { DashboardPageIntro, dashboardPanelClass } from "@/app/dashboard/dashboard-ui"
import { maskApiKeyFromLast4 } from "@/lib/apiKeys"
import { getCurrentUser } from "@/lib/session-user"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600"],
})

function formatDate(value: string | null) {
  if (!value) {
    return "Never"
  }

  return new Date(value).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  })
}

function formatDateTime(value: string | null) {
  if (!value) {
    return "No activity yet"
  }

  return new Date(value).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export default async function ApiKeysPage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  const usage = await getDashboardUsageData(user.id as string)

  let rows: ApiKeyListRow[] = []

  try {
    if (user.id === "test-user") {
      const cookieStore = await cookies()
      const rawList = cookieStore.get("pompora_test_api_keys")?.value
      const parsed = rawList ? (JSON.parse(rawList) as ApiKeyListRow[]) : []
      rows = Array.isArray(parsed) ? parsed : []
    } else {
      const admin = createSupabaseAdminClient()
      const { data } = await admin
        .from("api_keys")
        .select("name, plan, key_last4, created_at, last_used")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })

      rows = ((data as ApiKeyListRow[] | null) ?? []).map((row) => ({
        ...row,
        status: "active",
      }))
    }
  } catch {
    rows = []
  }

  const newestRow = rows[0] || null
  const activeKeyCount = rows.filter((row) => row.status !== "revoked").length
  const rotationDate = newestRow ? formatDate(newestRow.created_at) : "Pending setup"
  const lastActivity = newestRow ? formatDateTime(newestRow.last_used) : "No activity yet"

  return (
    <div className="flex min-h-[calc(100vh-170px)] flex-col px-2">
      <DashboardPageIntro title="Overview / API Keys" />

      <div className="flex flex-1 items-center justify-center py-8">
        <section
          className={`${dashboardPanelClass} w-full max-w-[76rem] border-[#e6dfd4] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] px-6 py-7 sm:px-8 sm:py-8`}
        >
          <div className="mx-auto w-full max-w-[68rem] space-y-8">
            <div className="text-center">
              <div className="font-mono text-[0.85rem] uppercase tracking-[0.16em] text-[#8d8578]">
                API Key Access
              </div>
            </div>

            <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
              <div className="border border-[#e7dece] bg-[rgba(255,255,255,0.32)] px-6 py-6 sm:px-7">
                <div className="space-y-5">
                  <div className="space-y-3">
                    <h1
                      className={`${bricolageGrotesque.className} max-w-2xl text-[2.45rem] font-semibold tracking-[-0.06em] text-[#201d1a] sm:text-[2.9rem]`}
                    >
                      Manage your API keys
                    </h1>
                    <p className="max-w-2xl text-[1rem] leading-7 text-[#625d56]">
                      Create and manage the API key your workspace uses for secure server-side
                      requests. Keys are revealed once on generation and can be rotated at any
                      time.
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.32)] px-4 py-4">
                      <div className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-[#8d8578]">
                        Active keys
                      </div>
                      <div className="mt-3 text-[1.9rem] tracking-[-0.06em] text-[#201d1a]">
                        {activeKeyCount}
                      </div>
                    </article>

                    <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.32)] px-4 py-4">
                      <div className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-[#8d8578]">
                        Last activity
                      </div>
                      <div className="mt-3 text-[1rem] leading-6 text-[#201d1a]">
                        {lastActivity}
                      </div>
                    </article>

                    <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.32)] px-4 py-4">
                      <div className="font-mono text-[0.72rem] uppercase tracking-[0.16em] text-[#8d8578]">
                        Last rotation
                      </div>
                      <div className="mt-3 text-[1rem] leading-6 text-[#201d1a]">
                        {rotationDate}
                      </div>
                    </article>
                  </div>
                </div>
              </div>

              <div className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)] px-5 py-5">
                <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Generate new API keys
                </div>
                <div className="mt-4 max-w-lg text-[0.98rem] leading-7 text-[#665f57]">
                  Generate, regenerate, or revoke the current key. Each new key is shown once, so
                  it should be copied immediately and stored securely.
                </div>

                <div className="mt-6">
                  <RegenerateButton hasKey={rows.length > 0} />
                </div>
              </div>
            </section>

            <section className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)]">
              <div className="border-b border-[#e7dece] px-5 py-4">
                <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  List existing keys
                </div>
                <div className="mt-2 text-[0.98rem] leading-7 text-[#665f57]">
                  Your current API key record and the most recent metadata available for it.
                </div>
              </div>

              <div className="px-5 py-5">
                <ApiKeyListSection initialRows={rows} />
              </div>
            </section>
          </div>
        </section>
      </div>
    </div>
  )
}
