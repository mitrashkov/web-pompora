import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { redirect } from "next/navigation"

import { signIn, testSignIn } from "@/app/auth/actions"
import OAuthButtonsClient from "@/app/auth/OAuthButtonsClient"
import { getCurrentUser } from "@/lib/session-user"
import {
  getCurrentTestLoginPassword,
  isTestLoginEnabled,
  TEST_LOGIN_EMAIL,
} from "@/lib/test-login"

function sanitizeNext(nextRaw: string | null) {
  const next = String(nextRaw || "").trim()
  if (!next.startsWith("/")) return "/dashboard"
  if (next.startsWith("//")) return "/dashboard"
  return next
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const next = sanitizeNext(typeof sp.next === "string" ? sp.next : null)

  const user = await getCurrentUser()
  if (user) {
    redirect(next)
  }

  const error = typeof sp.error === "string" ? sp.error : undefined
  const message = typeof sp.message === "string" ? sp.message : undefined
  const testLoginEnabled = isTestLoginEnabled()
  const testLoginPassword = getCurrentTestLoginPassword()

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="font-semibold tracking-tight">
            Pompora
          </a>
          <a
            href={`/signup?next=${encodeURIComponent(next)}`}
            className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Create account
          </a>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl justify-center px-6 py-16">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>
              Sign in to view your profile and credit usage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
                {error}
              </div>
            ) : null}
            {message === "check_email" ? (
              <div className="mb-4 rounded-md border bg-accent p-3 text-sm">
                Check your email to confirm your account, then sign in.
              </div>
            ) : null}
            {testLoginEnabled ? (
              <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 p-4 text-sm">
                <div className="font-medium text-emerald-900">Local test login</div>
                <div className="mt-1 text-emerald-800">
                  Use the hardcoded local account to open the dashboard without the real backend.
                </div>
                <div className="mt-3 space-y-1 font-mono text-xs text-emerald-950">
                  <div>Email: {TEST_LOGIN_EMAIL}</div>
                  <div>Password: {testLoginPassword}</div>
                </div>
                <form action={testSignIn} className="mt-4">
                  <input type="hidden" name="next" value={next} />
                  <input type="hidden" name="email" value={TEST_LOGIN_EMAIL} />
                  <input type="hidden" name="password" value={testLoginPassword} />
                  <button
                    type="submit"
                    className="inline-flex h-10 items-center justify-center rounded-md bg-emerald-600 px-4 text-sm font-medium text-white hover:bg-emerald-700"
                  >
                    Continue as test user
                  </button>
                </form>
              </div>
            ) : null}

            <OAuthButtonsClient next={next} />

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <div className="text-xs text-muted-foreground">or</div>
              <div className="h-px flex-1 bg-border" />
            </div>

            <form action={signIn} className="grid gap-4">
              <input type="hidden" name="next" value={next} />
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Sign in
              </button>

              <div className="text-center text-sm text-muted-foreground">
                Don&apos;t have an account?{" "}
                <a href="/signup" className="text-foreground underline">
                  Create one
                </a>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
