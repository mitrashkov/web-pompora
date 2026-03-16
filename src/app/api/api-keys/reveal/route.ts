import { NextResponse } from "next/server"
import { cookies } from "next/headers"

export async function GET() {
  const cookieStore = await cookies()
  const raw = cookieStore.get("pompora_new_api_key")?.value || ""

  if (!raw) {
    return NextResponse.json({ error: "not_found" }, { status: 404 })
  }

  cookieStore.set("pompora_new_api_key", "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  })

  return NextResponse.json({ apiKey: raw })
}
