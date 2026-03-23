"use client"

import { useState } from "react"

type Props = {
  email: string
}

type ModalType = "verification" | "password" | "sessions" | null

export default function SecurityWorkspacePanel({ email }: Props) {
  const [modalType, setModalType] = useState<ModalType>(null)
  const [loginAlerts, setLoginAlerts] = useState(true)
  const [deviceAlerts, setDeviceAlerts] = useState(true)
  const [suspiciousAlerts, setSuspiciousAlerts] = useState(true)
  const [verificationMessage, setVerificationMessage] = useState<string | null>(null)
  const [sessionMessage, setSessionMessage] = useState<string | null>(null)
  const [sessions, setSessions] = useState([
    { id: "current", name: "Current browser session", detail: "Active on this device now.", active: true },
    { id: "macbook", name: "MacBook Pro", detail: "Last active 2 hours ago in Sofia.", active: false },
    { id: "chrome", name: "Chrome on Windows", detail: "Last active 3 days ago.", active: false },
  ])
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState<string | null>(null)
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null)
  const [isSavingPassword, setIsSavingPassword] = useState(false)

  async function changePassword() {
    setPasswordError(null)
    setPasswordSuccess(null)

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Fill out all password fields.")
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation must match.")
      return
    }

    setIsSavingPassword(true)
    try {
      const res = await fetch("/api/security/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      })

      const json = (await res.json().catch(() => null)) as
        | { details?: string; error?: string }
        | null

      if (!res.ok) {
        setPasswordError(json?.details || json?.error || "Failed to change password.")
        return
      }

      setPasswordSuccess("Password updated successfully.")
      setCurrentPassword("")
      setNewPassword("")
      setConfirmPassword("")
    } finally {
      setIsSavingPassword(false)
    }
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.26)] px-5 py-5">
          <div className="flex flex-col gap-3 border-b border-[#e8dfd2] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
              Two-factor authentication
            </div>
            <button
              type="button"
              onClick={() => setModalType("verification")}
              className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
            >
              Verification
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.42)] px-4 py-4">
              <div className="text-[1rem] text-[#201d1a]">Add a second verification step</div>
              <div className="mt-2 text-[0.95rem] leading-7 text-[#665f57]">
                Use an authenticator app or recovery method to reduce the risk of unauthorized
                access if your password is ever exposed.
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.38)] px-4 py-4">
                <div className="text-[0.82rem] text-[#7b7368]">Status</div>
                <div className="mt-2 text-[1rem] text-[#201d1a]">Disabled</div>
              </div>
              <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.38)] px-4 py-4">
                <div className="text-[0.82rem] text-[#7b7368]">Recovery method</div>
                <div className="mt-2 text-[1rem] text-[#201d1a]">Email fallback</div>
              </div>
            </div>
          </div>

          {verificationMessage ? (
            <div className="mt-4 text-[0.92rem] text-[#2c8b57]">{verificationMessage}</div>
          ) : null}
        </article>

        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)] px-5 py-5">
          <div className="flex flex-col gap-3 border-b border-[#e8dfd2] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
              Password
            </div>
            <button
              type="button"
              onClick={() => {
                setPasswordError(null)
                setPasswordSuccess(null)
                setModalType("password")
              }}
              className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
            >
              Change password
            </button>
          </div>

          <div className="mt-5 space-y-4">
            <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.42)] px-4 py-4">
              <div className="text-[1rem] text-[#201d1a]">Use a strong unique password</div>
              <div className="mt-2 text-[0.95rem] leading-7 text-[#665f57]">
                Rotate passwords periodically and avoid reusing them across tools, browsers, or
                personal accounts.
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.38)] px-4 py-4">
                <div className="text-[0.82rem] text-[#7b7368]">Password status</div>
                <div className="mt-2 text-[1rem] text-[#201d1a]">Available to update</div>
              </div>
              <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.38)] px-4 py-4">
                <div className="text-[0.82rem] text-[#7b7368]">Suggested action</div>
                <div className="mt-2 text-[1rem] text-[#201d1a]">Rotate if shared elsewhere</div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)] px-5 py-5">
          <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
            Sessions
          </div>

          <div className="mt-5 space-y-4">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="border border-[#e4dacd] bg-[rgba(255,255,255,0.42)] px-4 py-4"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="text-[1rem] text-[#201d1a]">{session.name}</div>
                    <div className="mt-2 text-[0.95rem] leading-7 text-[#665f57]">
                      {session.active ? `${session.detail} Signed in as ${email || "your account"}.` : session.detail}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <span className="inline-flex w-fit border border-[#ddd4c6] bg-[rgba(255,255,255,0.48)] px-3 py-2 font-mono text-[0.72rem] uppercase tracking-[0.14em] text-[#5c564e]">
                      {session.active ? "Active" : "Recent"}
                    </span>
                    {!session.active ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSessions((current) => current.filter((item) => item.id !== session.id))
                          setSessionMessage(`${session.name} disconnected for local testing.`)
                        }}
                        className="inline-flex h-10 items-center justify-center border border-[#dfcdc8] bg-[rgba(255,255,255,0.34)] px-4 text-[0.88rem] font-medium text-[#6a5f58] transition hover:bg-[rgba(255,245,245,0.72)] hover:text-[rgb(244,98,98)]"
                      >
                        Disconnect
                      </button>
                    ) : null}
                  </div>
                </div>
              </div>
            ))}

            {sessionMessage ? (
              <div className="text-[0.92rem] text-[#2c8b57]">{sessionMessage}</div>
            ) : null}
          </div>
        </article>

        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)] px-5 py-5">
          <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
            Alerts
          </div>

          <div className="mt-5 space-y-4">
            {[
              {
                label: "Login alerts",
                description: "Receive a notification when your account signs in from a new session.",
                checked: loginAlerts,
                onChange: setLoginAlerts,
              },
              {
                label: "New device alerts",
                description: "Be notified when access is attempted from an unfamiliar device.",
                checked: deviceAlerts,
                onChange: setDeviceAlerts,
              },
              {
                label: "Suspicious activity alerts",
                description: "Get high-priority notifications for unusual sign-in patterns.",
                checked: suspiciousAlerts,
                onChange: setSuspiciousAlerts,
              },
            ].map((item) => (
              <label
                key={item.label}
                className="flex items-start justify-between gap-5 border border-[#e4dacd] bg-[rgba(255,255,255,0.38)] px-4 py-4"
              >
                <div className="max-w-xl">
                  <div className="text-[1rem] text-[#201d1a]">{item.label}</div>
                  <div className="mt-1 text-[0.92rem] leading-6 text-[#6b655d]">
                    {item.description}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(event) => item.onChange(event.target.checked)}
                  className="mt-1 h-4 w-4 border-[#d0c5b7] bg-white text-[#201d1a]"
                />
              </label>
            ))}
          </div>
        </article>
      </section>

      {modalType === "verification" ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(24,20,16,0.22)] px-4">
          <div className="w-full max-w-[32rem] border border-[#ddd3c5] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] p-6 shadow-[0_18px_40px_rgba(74,52,22,0.1)]">
            <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
              Verification
            </div>
            <h2 className="mt-4 text-[1.5rem] tracking-[-0.05em] text-[#201d1a]">
              Two-factor authentication setup
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="border border-[#e4dacd] bg-[rgba(255,255,255,0.42)] px-4 py-4">
                <div className="text-[1rem] text-[#201d1a]">Authenticator app</div>
                <div className="mt-2 text-[0.94rem] leading-6 text-[#665f57]">
                  Scan a code and confirm a one-time passcode to finish setup.
                </div>
              </div>
              <div className="border border-dashed border-[#d7cdbc] bg-[rgba(255,255,255,0.28)] px-4 py-4 text-[0.94rem] leading-6 text-[#665f57]">
                QR code preview placeholder for local UI testing.
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  setVerificationMessage("Verification setup staged for local testing.")
                  setModalType(null)
                }}
                className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.62)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.82)] hover:text-[#201d1a]"
              >
                Continue setup
              </button>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="inline-flex h-11 items-center justify-center border border-[#d7cdbc] bg-[rgba(255,255,255,0.34)] px-4 text-[0.92rem] font-medium text-[#6a635a] transition hover:bg-[rgba(255,255,255,0.58)] hover:text-[#201d1a]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {modalType === "password" ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(24,20,16,0.22)] px-4">
          <div className="w-full max-w-[32rem] border border-[#ddd3c5] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] p-6 shadow-[0_18px_40px_rgba(74,52,22,0.1)]">
            <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
              Change password
            </div>
            <div className="mt-5 space-y-4">
              <label className="block">
                <span className="text-[0.88rem] text-[#736d63]">Current password</span>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  className="mt-2 h-12 w-full border border-[#d6cab9] bg-[rgba(255,255,255,0.64)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bba98e]"
                />
              </label>
              <label className="block">
                <span className="text-[0.88rem] text-[#736d63]">New password</span>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="mt-2 h-12 w-full border border-[#d6cab9] bg-[rgba(255,255,255,0.64)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bba98e]"
                />
              </label>
              <label className="block">
                <span className="text-[0.88rem] text-[#736d63]">Confirm new password</span>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="mt-2 h-12 w-full border border-[#d6cab9] bg-[rgba(255,255,255,0.64)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bba98e]"
                />
              </label>
            </div>

            {passwordError ? <div className="mt-4 text-[0.92rem] text-[rgb(244,98,98)]">{passwordError}</div> : null}
            {passwordSuccess ? <div className="mt-4 text-[0.92rem] text-[#2c8b57]">{passwordSuccess}</div> : null}

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => changePassword()}
                disabled={isSavingPassword}
                className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.62)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.82)] hover:text-[#201d1a] disabled:opacity-50"
              >
                Save password
              </button>
              <button
                type="button"
                onClick={() => setModalType(null)}
                className="inline-flex h-11 items-center justify-center border border-[#d7cdbc] bg-[rgba(255,255,255,0.34)] px-4 text-[0.92rem] font-medium text-[#6a635a] transition hover:bg-[rgba(255,255,255,0.58)] hover:text-[#201d1a]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      ) : null}

    </div>
  )
}
