import { redirect } from "next/navigation"
import { Bricolage_Grotesque } from "next/font/google"

import { getCurrentUser } from "@/lib/session-user"

import { DashboardPageIntro, dashboardPanelClass } from "@/app/dashboard/dashboard-ui"

import ProfileWorkspacePanel from "./ProfileWorkspacePanel"

const bricolageGrotesque = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600"],
})

export default async function ProfilePage() {
  const user = await getCurrentUser()
  if (!user?.id) {
    redirect("/login")
  }

  const name = typeof user.name === "string" && user.name.trim() ? user.name.trim() : "Pompora User"
  const email = typeof user.email === "string" ? user.email : ""

  return (
    <div className="flex min-h-[calc(100vh-170px)] flex-col px-2">
      <DashboardPageIntro title="Settings / Profile" />

      <div className="flex flex-1 items-center justify-center py-8">
        <section
          className={`${dashboardPanelClass} w-full max-w-[78rem] border-[#e6dfd4] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] px-6 py-7 sm:px-8 sm:py-8`}
        >
          <div className="mx-auto w-full max-w-[69rem] space-y-8">
            <div className="text-center">
              <div className="font-mono text-[0.85rem] uppercase tracking-[0.16em] text-[#8d8578]">
                Profile Settings
              </div>
              <h1
                className={`${bricolageGrotesque.className} mt-4 text-[2.45rem] tracking-[-0.06em] text-[#201d1a] sm:text-[2.9rem]`}
              >
                Personal profile, workspace defaults, and notification preferences
              </h1>
              <p className="mx-auto mt-3 max-w-3xl text-[1rem] leading-7 text-[#645f57]">
                Shape how your account appears, how your workspace defaults behave, and how Pompora
                keeps you informed.
              </p>
            </div>

            <ProfileWorkspacePanel name={name} email={email} />
          </div>
        </section>
      </div>
    </div>
  )
}
