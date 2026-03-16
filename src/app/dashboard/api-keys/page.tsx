import { cookies } from "next/headers"
import { redirect } from "next/navigation"

import RegenerateButton from "@/app/dashboard/api-keys/RegenerateButton"
import {
  DashboardPageIntro,
  DashboardPanel,
  dashboardMutedTextClass,
  dashboardPanelClass,
} from "@/app/dashboard/dashboard-ui"
import { maskApiKeyFromLast4 } from "@/lib/apiKeys"
import { getCurrentUser } from "@/lib/session-user"
import { createSupabaseAdminClient } from "@/lib/supabase/admin"

type ApiKeyRow = {
  name: string
  plan: string
  key_last4: string
  created_at: string
  last_used: string | null
}

export default async function ApiKeysPage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  let row: ApiKeyRow | null = null

  try {
    if (user.id === "test-user") {
      const cookieStore = await cookies()
      const last4 = cookieStore.get("pompora_test_api_key_last4")?.value
      const createdAt = cookieStore.get("pompora_test_api_key_created_at")?.value

      row = last4
        ? {
            name: "Local Test Key",
            plan: "starter",
            key_last4: last4,
            created_at: createdAt || new Date().toISOString(),
            last_used: new Date().toISOString(),
          }
        : null
    } else {
      const userId = user.id as string
      const admin = createSupabaseAdminClient()

      const { data: rows } = await admin
        .from("api_keys")
        .select("name, plan, key_last4, created_at, last_used")
        .eq("user_id", userId)
        .limit(1)

      row = (rows?.[0] as ApiKeyRow | undefined) || null
    }
  } catch {
    row = null
  }

  return (
    <div className="space-y-4">
      <DashboardPageIntro title="Overview / API Keys" />

      <section className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr]">
        <DashboardPanel
          title="Generate new API keys"
          description="Use the controls below to generate, regenerate, or revoke your current key."
          action={<RegenerateButton hasKey={Boolean(row)} />}
        >
          <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
            <div className={`${dashboardPanelClass} p-4`}>
              <div className="text-sm font-semibold text-[#35322d]">Current key</div>
              <div className="mt-3 rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-3 font-mono text-sm text-[#24231f]">
                {row ? maskApiKeyFromLast4(row.key_last4) : "No key generated yet"}
              </div>
              <div className={`mt-3 ${dashboardMutedTextClass}`}>
                Regenerated keys are revealed once and should be stored securely.
              </div>
            </div>

            <div className={`${dashboardPanelClass} p-4`}>
              <div className="text-sm font-semibold text-[#35322d]">Key usage statistics</div>
              <div className="mt-4 space-y-3 text-sm text-[#4c4943]">
                <div className="flex items-center justify-between">
                  <span>Requests today</span>
                  <span className="font-semibold">128</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Success rate</span>
                  <span className="font-semibold">99.1%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Average latency</span>
                  <span className="font-semibold">340ms</span>
                </div>
              </div>
            </div>
          </div>
        </DashboardPanel>

        <DashboardPanel
          title="List existing keys"
          description="Your current server-side key record and usage metadata."
        >
          <div className="overflow-hidden rounded-[14px] border border-[#ece3d6]">
            <div className="grid grid-cols-[1.1fr_0.8fr_1fr_1fr] border-b border-[#ece3d6] bg-[#faf7f2] px-4 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#6e6961]">
              <span>Name</span>
              <span>Plan</span>
              <span>Created</span>
              <span>Last used</span>
            </div>
            {row ? (
              <div className="grid grid-cols-[1.1fr_0.8fr_1fr_1fr] items-center px-4 py-4 text-sm text-[#4c4943]">
                <span>{row.name || "Default key"}</span>
                <span className="capitalize">{row.plan}</span>
                <span>{new Date(row.created_at).toLocaleString()}</span>
                <span>{row.last_used ? new Date(row.last_used).toLocaleString() : "Never"}</span>
              </div>
            ) : (
              <div className="px-4 py-6 text-sm text-[#6f6a62]">
                No key has been generated yet.
              </div>
            )}
          </div>
        </DashboardPanel>
      </section>
    </div>
  )
}
