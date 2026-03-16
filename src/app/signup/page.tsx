import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { signUp } from "@/app/auth/actions"
import OAuthButtonsClient from "@/app/auth/OAuthButtonsClient"
import { getAuth } from "@/lib/auth"

function sanitizeNext(nextRaw: string | null) {
  const next = String(nextRaw || "").trim()
  if (!next.startsWith("/")) return "/dashboard"
  if (next.startsWith("//")) return "/dashboard"
  return next
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const next = sanitizeNext(typeof sp.next === "string" ? sp.next : null)

  const auth = await getAuth()
  const session = (await auth.api.getSession({
    headers: await headers(),
  })) as any

  if (session?.user) {
    redirect(next)
  }
  const error = typeof sp.error === "string" ? sp.error : undefined

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="font-semibold tracking-tight">
            Pompora
          </a>
          <a
            href={`/login?next=${encodeURIComponent(next)}`}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Login
          </a>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl justify-center px-6 py-16">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Create account</CardTitle>
            <CardDescription>
              Create an account to access your dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {error ? (
              <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm">
                {error}
              </div>
            ) : null}

            <OAuthButtonsClient next={next} />

            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <div className="text-xs text-muted-foreground">or</div>
              <div className="h-px flex-1 bg-border" />
            </div>

            <form action={signUp} className="grid gap-4">
              <input type="hidden" name="next" value={next} />
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="first_name">First name</Label>
                  <Input id="first_name" name="first_name" type="text" required autoComplete="given-name" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="last_name">Last name</Label>
                  <Input id="last_name" name="last_name" type="text" required autoComplete="family-name" />
                </div>
              </div>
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
                  autoComplete="new-password"
                />
              </div>

              <button
                type="submit"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Create account
              </button>

              <div className="text-center text-sm text-muted-foreground">
                Already have an account?{" "}
                <a href="/login" className="text-foreground underline">
                  Sign in
                </a>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
