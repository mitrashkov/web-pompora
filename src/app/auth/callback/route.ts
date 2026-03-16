import { NextResponse, type NextRequest } from "next/server"

function sanitizeNext(nextRaw: string | null) {
  const next = String(nextRaw || "").trim()
  if (!next.startsWith("/")) return "/dashboard"
  if (next.startsWith("//")) return "/dashboard"
  return next
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const next = sanitizeNext(url.searchParams.get("next"))

  return NextResponse.redirect(new URL(next, request.url))
}
