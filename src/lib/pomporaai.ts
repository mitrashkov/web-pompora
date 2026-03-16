export function getPomporaAiBaseUrl() {
  const baseUrl = process.env.POMPORA_AI_BASE_URL
  if (!baseUrl) {
    throw new Error("Missing POMPORA_AI_BASE_URL")
  }
  return baseUrl.replace(/\/$/, "")
}

export function getPomporaAiApiKey() {
  return process.env.POMPORA_AI_API_KEY
}
