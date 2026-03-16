import { redirect } from "next/navigation"

import { getCurrentUser } from "@/lib/session-user"

import {
  DashboardPageIntro,
  DashboardPanel,
} from "@/app/dashboard/dashboard-ui"

export default async function ProfilePage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  return (
    <div className="space-y-4">
      <DashboardPageIntro title="Settings / Profile" />

      <DashboardPanel
        title="Profile management"
        description="Change your name and profile picture."
      >
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-[#35322d]">Name</label>
            <input
              defaultValue="Alex"
              className="mt-2 w-full rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-3 text-sm"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#35322d]">Email</label>
            <input
              defaultValue={typeof user.email === "string" ? user.email : ""}
              className="mt-2 w-full rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-3 text-sm"
            />
          </div>
        </div>

        <div className="mt-5 rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-4">
          <div className="text-sm font-semibold text-[#35322d]">Profile picture</div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <div className="h-14 w-14 rounded-full border border-[#ddd5cb] bg-[linear-gradient(180deg,#1f1f1f_0_48%,#f7f3ee_48%_100%)]" />
            <button
              type="button"
              className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
            >
              Change picture
            </button>
          </div>
        </div>
      </DashboardPanel>
    </div>
  )
}
