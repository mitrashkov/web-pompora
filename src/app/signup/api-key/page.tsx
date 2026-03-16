import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

import Reveal from "@/app/signup/api-key/Reveal"

export default function SignupApiKeyPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <a href="/" className="font-semibold tracking-tight">
            Pompora
          </a>
          <a
            href="/login"
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Login
          </a>
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl justify-center px-6 py-16">
        <Card className="w-full max-w-xl">
          <CardHeader>
            <CardTitle>API Key</CardTitle>
            <CardDescription>
              This key authenticates your Windows app / CLI / extensions. It is shown once.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Reveal />
            <div className="mt-6 flex gap-2">
              <a
                href="/dashboard"
                className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Go to dashboard
              </a>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
