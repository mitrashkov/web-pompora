export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="font-semibold tracking-tight">Pompora</div>
          <nav className="flex items-center gap-3">
            <a
              href="/pricing"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Pricing
            </a>
            <a
              href="/login"
              className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
            >
              Login
            </a>
            <a
              href="/signup"
              className="rounded-md bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Create account
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-16">
        <section className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              A modern development environment for building faster.
            </h1>
            <p className="text-lg text-muted-foreground">
              Pompora brings code editing and terminal workflows into one focused
              experience — with usage-based credits for what matters.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <a
                href="/signup"
                className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Get started
              </a>
              <a
                href="/login"
                className="inline-flex h-11 items-center justify-center rounded-md border px-6 text-sm font-medium hover:bg-accent"
              >
                Sign in
              </a>
            </div>
          </div>

          <div className="rounded-xl border bg-card p-6 shadow-sm">
            <div className="space-y-4">
              <div className="text-sm font-medium">What you get</div>
              <div className="grid gap-3">
                <div className="rounded-lg border p-4">
                  <div className="font-medium">Profile & credits</div>
                  <div className="text-sm text-muted-foreground">
                    Track your current credit balance and recent usage.
                  </div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="font-medium">Simple auth</div>
                  <div className="text-sm text-muted-foreground">
                    Create an account, log in, and manage your session securely.
                  </div>
                </div>
                <div className="rounded-lg border p-4">
                  <div className="font-medium">Deploy-ready</div>
                  <div className="text-sm text-muted-foreground">
                    Works great with Vercel + Supabase on free tiers.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}
