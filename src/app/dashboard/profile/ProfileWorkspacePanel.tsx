"use client"

import { useMemo, useState } from "react"
import { Pencil } from "lucide-react"

type Props = {
  name: string
  email: string
}

function splitName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  return {
    firstName: parts[0] || "",
    lastName: parts.length > 1 ? parts[parts.length - 1] : "",
  }
}

function makeInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "P"
  return parts.slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("")
}

export default function ProfileWorkspacePanel({ name, email }: Props) {
  const parsedName = useMemo(() => splitName(name), [name])
  const [firstName, setFirstName] = useState(parsedName.firstName)
  const [lastName, setLastName] = useState(parsedName.lastName)
  const [displayName, setDisplayName] = useState(name)
  const [emailValue, setEmailValue] = useState(email)
  const [emailDraft, setEmailDraft] = useState("")
  const [productUpdates, setProductUpdates] = useState(true)
  const [usageDigest, setUsageDigest] = useState(true)
  const [billingAlerts, setBillingAlerts] = useState(true)
  const [securityAlerts, setSecurityAlerts] = useState(true)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [pictureMessage, setPictureMessage] = useState<string | null>(null)
  const [editProfileOpen, setEditProfileOpen] = useState(false)

  function stageSave(message: string) {
    setSavedMessage(message)
  }

  function saveName() {
    const nextName = `${firstName} ${lastName}`.trim() || "Pompora User"
    setDisplayName(nextName)
    setSavedMessage("Profile name staged for local testing.")
    setEditProfileOpen(false)
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.3)] px-6 py-6 sm:px-7 xl:col-span-2">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <div className="relative inline-flex">
                <div className="inline-flex h-[124px] w-[124px] items-center justify-center rounded-full border border-[#ddd3c4] bg-[radial-gradient(circle_at_34%_28%,#f7f1e8_0%,#eee4d2_34%,#d8c49b_68%,#1f1b17_100%)] text-[2.1rem] font-medium tracking-[-0.05em] text-[#181512] shadow-[inset_0_1px_0_rgba(255,255,255,0.42)]">
                  {makeInitials(displayName).charAt(0)}
                </div>
                <button
                  type="button"
                  onClick={() => setPictureMessage("Profile photo change staged for local testing.")}
                  className="absolute right-[4px] top-[6px] inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#d5ccb9] bg-[rgba(247,241,230,0.95)] text-[#6a6258] transition hover:border-[#bfae91] hover:bg-[rgba(255,248,238,1)] hover:text-[#201d1a]"
                  aria-label="Edit profile photo"
                >
                  <Pencil className="h-[14px] w-[14px]" strokeWidth={1.8} />
                </button>
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Profile overview
                </div>
                <div className="text-[2.1rem] tracking-[-0.06em] text-[#201d1a]">{displayName}</div>
                <div className="text-[1rem] text-[#655f56]">{emailValue}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setEditProfileOpen(true)}
              className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
            >
              Edit profile
            </button>
          </div>

          {pictureMessage ? (
            <div className="mt-4 text-[0.92rem] text-[#2c8b57]">{pictureMessage}</div>
          ) : null}
        </article>
      </section>

      <section>
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.26)] px-5 py-5">
          <div className="flex flex-col gap-3 border-b border-[#e8dfd2] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
                Other
              </div>
            </div>
          </div>

          <div className="mt-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end">
              <label className="block min-w-0 flex-1">
                <span className="text-[0.88rem] text-[#736d63]">Email</span>
                <input
                  value={emailDraft}
                  onChange={(event) => setEmailDraft(event.target.value)}
                  placeholder={email}
                  className="mt-2 h-12 w-full border border-[#e3dbcf] bg-[rgba(255,255,255,0.46)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bca98f]"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  if (emailDraft.trim()) {
                    setEmailValue(emailDraft.trim())
                    setEmailDraft("")
                  }
                  stageSave("Email change staged for local testing.")
                }}
                className="inline-flex h-12 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
              >
                Update email
              </button>
            </div>
          </div>

          {savedMessage ? <div className="mt-4 text-[0.92rem] text-[#2c8b57]">{savedMessage}</div> : null}
        </article>
      </section>

      <section>
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)] px-5 py-5">
          <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
            Notifications
          </div>

          <div className="mt-5 space-y-4">
            {[
              {
                label: "Product updates",
                description: "Receive release notes and major feature announcements.",
                checked: productUpdates,
                onChange: setProductUpdates,
              },
              {
                label: "Usage digests",
                description: "Get regular summaries for usage and workspace activity.",
                checked: usageDigest,
                onChange: setUsageDigest,
              },
              {
                label: "Billing alerts",
                description: "Be notified when plan changes or billing events need attention.",
                checked: billingAlerts,
                onChange: setBillingAlerts,
              },
              {
                label: "Security alerts",
                description: "Receive sign-in, session, and sensitive account notices.",
                checked: securityAlerts,
                onChange: setSecurityAlerts,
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

      {editProfileOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(24,20,16,0.22)] px-4">
          <div className="w-full max-w-[30rem] border border-[#ddd3c5] bg-[linear-gradient(180deg,#f7f1e6_0%,#f4ede1_100%)] p-6 shadow-[0_18px_40px_rgba(74,52,22,0.1)]">
            <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
              Edit profile
            </div>

            <h2 className="mt-4 text-[1.5rem] tracking-[-0.05em] text-[#201d1a]">
              Update your name
            </h2>

            <div className="mt-5 grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="text-[0.88rem] text-[#736d63]">First name</span>
                <input
                  value={firstName}
                  onChange={(event) => setFirstName(event.target.value)}
                  className="mt-2 h-12 w-full border border-[#d6cab9] bg-[rgba(255,255,255,0.64)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bba98e]"
                />
              </label>

              <label className="block">
                <span className="text-[0.88rem] text-[#736d63]">Last name</span>
                <input
                  value={lastName}
                  onChange={(event) => setLastName(event.target.value)}
                  className="mt-2 h-12 w-full border border-[#d6cab9] bg-[rgba(255,255,255,0.64)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bba98e]"
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => saveName()}
                className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.62)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.82)] hover:text-[#201d1a]"
              >
                Save name
              </button>

              <button
                type="button"
                onClick={() => setEditProfileOpen(false)}
                className="inline-flex h-11 items-center justify-center border border-[#d7cdbc] bg-[rgba(255,255,255,0.34)] px-4 text-[0.92rem] font-medium text-[#6a635a] transition hover:bg-[rgba(255,255,255,0.58)] hover:text-[#201d1a]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
