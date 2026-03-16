import { ReactNode } from "react"

import DashboardShell from "@/app/dashboard/DashboardShell"
import { getCurrentUser } from "@/lib/session-user"

function getDisplayName(user: any) {
  if (typeof user?.name === "string" && user.name.trim()) {
    return user.name.trim().split(/\s+/)[0]
  }

  if (typeof user?.email === "string" && user.email.includes("@")) {
    const localPart = user.email.split("@")[0]
    const normalized = localPart.replace(/[._-]+/g, " ").trim()

    if (normalized) {
      const [firstWord] = normalized.split(/\s+/)
      return firstWord.charAt(0).toUpperCase() + firstWord.slice(1)
    }
  }

  return "there"
}

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode
}) {
  const user = await getCurrentUser()

  return (
    <DashboardShell
      displayName={getDisplayName(user)}
      email={typeof user?.email === "string" ? user.email : ""}
    >
      {children}
    </DashboardShell>
  )
}
