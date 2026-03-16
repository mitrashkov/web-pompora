export function assertEncryptionKeyB64(keyB64: string | undefined): string {
  if (!keyB64) {
    throw new Error("Missing POMPORA_ENCRYPTION_KEY")
  }

  return keyB64
}

function bytesToBase64(bytes: Uint8Array) {
  let binary = ""
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!)
  return btoa(binary)
}

function base64ToBytes(b64: string) {
  const binary = atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

async function importAesKey(keyB64: string) {
  const raw = base64ToBytes(keyB64)
  if (raw.byteLength !== 32) {
    throw new Error("POMPORA_ENCRYPTION_KEY must be base64-encoded 32 bytes")
  }
  return crypto.subtle.importKey("raw", raw, { name: "AES-GCM" }, false, [
    "encrypt",
    "decrypt",
  ])
}

export async function encryptSecret(plaintext: string, keyB64: string) {
  const key = await importAesKey(keyB64)
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const pt = new TextEncoder().encode(plaintext)
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, pt))
  const out = new Uint8Array(iv.byteLength + ct.byteLength)
  out.set(iv, 0)
  out.set(ct, iv.byteLength)
  return bytesToBase64(out)
}

export async function decryptSecret(encryptedB64: string, keyB64: string) {
  const key = await importAesKey(keyB64)
  const raw = base64ToBytes(encryptedB64)
  if (raw.byteLength < 13) throw new Error("Invalid encrypted payload")
  const iv = raw.slice(0, 12)
  const ct = raw.slice(12)
  const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, ct)
  return new TextDecoder().decode(pt)
}
