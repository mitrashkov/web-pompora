import { NextResponse } from "next/server"

import { getAuth } from "@/lib/auth"
import { getSessionUserFromRequest } from "@/lib/authz"
import {
  getCurrentTestLoginPassword,
  setCurrentTestLoginPassword,
} from "@/lib/test-login"

export async function POST(request: Request) {
  try {
    const authUser = await getSessionUserFromRequest(request)
    if (!authUser) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 })
    }

    const body = (await request.json().catch(() => null)) as
      | {
          currentPassword?: string
          newPassword?: string
        }
      | null

    const currentPassword = body?.currentPassword?.trim() || ""
    const newPassword = body?.newPassword?.trim() || ""

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ error: "bad_request" }, { status: 400 })
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        { error: "bad_request", details: "New password must be at least 8 characters." },
        { status: 400 }
      )
    }

    if (authUser.userId === "test-user") {
      if (currentPassword !== getCurrentTestLoginPassword()) {
        return NextResponse.json(
          { error: "bad_request", details: "Current password is incorrect." },
          { status: 400 }
        )
      }

      setCurrentTestLoginPassword(newPassword)
      return NextResponse.json({ ok: true })
    }

    const auth = await getAuth()
    await auth.api.changePassword({
      body: {
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      },
      headers: request.headers,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to change password."
    return NextResponse.json({ error: "internal_error", details: message }, { status: 500 })
  }
}
