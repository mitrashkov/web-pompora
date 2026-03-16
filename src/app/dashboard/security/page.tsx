import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/session-user"

import {
  DashboardPageIntro,
  DashboardPanel,
} from "@/app/dashboard/dashboard-ui"

export default async function SecurityPage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  return (
    <div className="space-y-4">
      <DashboardPageIntro title="Settings / Security" />

      <DashboardPanel
        title="Security"
        description="Manage 2FA and password settings."
      >
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
          >
            Enable 2FA
          </button>
          <button
            type="button"
            className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
          >
            Change password
          </button>
        </div>
      </DashboardPanel>
    </div>
  )
}
