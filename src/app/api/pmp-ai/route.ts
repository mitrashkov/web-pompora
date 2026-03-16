import { NextResponse, type NextRequest } from "next/server"

import { getPomporaAiBaseUrl } from "@/lib/pomporaai"

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json().catch(() => null)) as
      | { apiKey?: unknown; prompt?: unknown; thinking?: unknown }
      | null

    const apiKey = String(body?.apiKey || "").trim()
    const prompt = String(body?.prompt || "").trim()
    const thinking = String(body?.thinking || "slow").toLowerCase().trim()

    if (!apiKey) {
      return NextResponse.json({ error: "missing_api_key" }, { status: 400 })
    }
    if (!prompt) {
      return NextResponse.json({ error: "missing_prompt" }, { status: 400 })
    }

    const baseUrl = getPomporaAiBaseUrl()
    const res = await fetch(`${baseUrl}/v1/ai`, {
      method: "POST",
      headers: {
        authorization: `Bearer ${apiKey}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({ input: prompt, thinking }),
    })

    const text = await res.text().catch(() => "")
    let json: unknown = null
    try {
      json = JSON.parse(text)
    } catch {
      json = { raw: text }
    }

    return NextResponse.json(json, { status: res.status })
  } catch {
    return NextResponse.json({ error: "internal_error" }, { status: 500 })
  }
}
