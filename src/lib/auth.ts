import { betterAuth } from "better-auth"
import { nextCookies } from "better-auth/next-js"
import { getCloudflareContext } from "@opennextjs/cloudflare"
import { D1Dialect } from "kysely-d1"

function getBaseURL() {
  const v =
    process.env.BETTER_AUTH_URL ||
    process.env.AUTH_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    "http://localhost:3000"
  return v.replace(/\/$/, "")
}

async function getD1Database() {
  const { env } = await getCloudflareContext({ async: true })
  const d1 = (env as any).POMPORA_AUTH
  return {
    dialect: new D1Dialect({ database: d1 }),
    type: "sqlite",
  }
}

export function createAuthConfig(database: any) {
  return {
    secret: process.env.BETTER_AUTH_SECRET as string,
    baseURL: getBaseURL(),
    database,
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: false,
      autoSignIn: true,
    },
    socialProviders: {
      google: {
        clientId: process.env.GOOGLE_CLIENT_ID as string,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
      },
      github: {
        clientId: process.env.GITHUB_CLIENT_ID as string,
        clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
      },
    },
    advanced: {
      cookiePrefix: "pompora",
    },
    trustedOrigins: ["http://localhost:3000", "https://pompora.dev"],
    plugins: [nextCookies()],
  }
}

let _auth:
  | ReturnType<typeof betterAuth>
  | null = null

let _authInit: Promise<ReturnType<typeof betterAuth>> | null = null

export async function getAuth() {
  if (_auth) return _auth
  if (!_authInit) {
    _authInit = (async () => {
      const database = await getD1Database()
      _auth = betterAuth(createAuthConfig(database))
      return _auth
    })()
  }
  return _authInit
}
