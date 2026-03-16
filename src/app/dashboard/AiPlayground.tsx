"use client"

import { useMemo, useState } from "react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"

type TokensState =
  | { status: "idle" | "loading"; tokensLeft: number | null; plan: string | null }
  | { status: "error"; tokensLeft: number | null; plan: string | null }

export default function AiPlayground() {
  const [prompt, setPrompt] = useState("")
  const [plan, setPlan] = useState("starter")
  const [apiKey, setApiKey] = useState("")
  const [thinking, setThinking] = useState("slow")
  const [result, setResult] = useState<string | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [tokens, setTokens] = useState<TokensState>({
    status: "idle",
    tokensLeft: null,
    plan: null,
  })

  const canRun = useMemo(() => prompt.trim().length > 0 && !isRunning, [prompt, isRunning])

  async function refreshTokens() {
    setTokens((t) => ({ ...t, status: "loading" }))
    try {
      const res = await fetch("/api/tokens", { cache: "no-store" })
      if (!res.ok) {
        setTokens((t) => ({ ...t, status: "error" }))
        return
      }
      const data = (await res.json()) as { tokens_left?: number; plan?: string }
      setTokens({
        status: "idle",
        tokensLeft: typeof data.tokens_left === "number" ? data.tokens_left : null,
        plan: typeof data.plan === "string" ? data.plan : null,
      })
    } catch {
      setTokens((t) => ({ ...t, status: "error" }))
    }
  }

  async function run() {
    setIsRunning(true)
    setResult(null)
    try {
      const res = await fetch("/api/pmp-ai", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan, prompt, apiKey, thinking }),
      })

      const json = (await res.json()) as { response?: string; tokens_left?: number }
      if (!res.ok) {
        setResult(`Error: ${JSON.stringify(json)}`)
        return
      }

      setResult(json.response ?? "")
      await refreshTokens()
    } catch (e) {
      setResult(`Error: ${String(e)}`)
    } finally {
      setIsRunning(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>AI Playground</CardTitle>
        <CardDescription>
          Send a prompt to your self-hosted Pompora AI server.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Plan</span>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={plan}
              onChange={(e) => setPlan(e.target.value)}
            >
              <option value="starter">starter</option>
              <option value="plus">plus</option>
              <option value="pro">pro</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Mode</span>
            <select
              className="h-10 rounded-md border bg-background px-3 text-sm"
              value={thinking}
              onChange={(e) => setThinking(e.target.value)}
            >
              <option value="slow">slow</option>
              <option value="fast">fast</option>
              <option value="reasoning">reasoning</option>
            </select>
          </div>

          <button
            type="button"
            onClick={refreshTokens}
            className="inline-flex h-10 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent"
          >
            Refresh tokens
          </button>

          <div className="text-sm text-muted-foreground">
            Tokens left: {tokens.tokensLeft ?? "—"}
          </div>
        </div>

        <div className="grid gap-2">
          <div className="text-sm font-medium">API key</div>
          <Input
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste your API key (pompora_live_sk-...)"
          />

          <div className="text-sm font-medium">Prompt</div>
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Ask the AI to generate code..."
          />
        </div>

        <button
          type="button"
          disabled={!canRun}
          onClick={run}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
        >
          {isRunning ? "Running..." : "Run"}
        </button>

        {result !== null ? (
          <pre className="whitespace-pre-wrap rounded-md border bg-card p-4 text-sm">
            {result}
          </pre>
        ) : null}
      </CardContent>
    </Card>
  )
}
