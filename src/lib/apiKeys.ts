import crypto from "crypto"

export type GeneratedApiKey = {
  raw: string
  hash: string
  last4: string
}

export function generateApiKey(): GeneratedApiKey {
  const raw = `pompora_live_sk-${crypto.randomBytes(32).toString("hex")}`
  const hash = crypto.createHash("sha256").update(raw).digest("hex")
  const last4 = raw.slice(-4)

  return { raw, hash, last4 }
}

export function maskApiKeyFromLast4(last4: string) {
  return `pompora_live_sk-************${last4}`
}
