"use client"

import { useMemo, useState } from "react"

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
  const [productUpdates, setProductUpdates] = useState(true)
  const [usageDigest, setUsageDigest] = useState(true)
  const [billingAlerts, setBillingAlerts] = useState(true)
  const [securityAlerts, setSecurityAlerts] = useState(true)
  const [savedMessage, setSavedMessage] = useState<string | null>(null)
  const [pictureMessage, setPictureMessage] = useState<string | null>(null)

  function stageSave(message: string) {
    setSavedMessage(message)
  }

  return (
    <div className="space-y-5">
      <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.3)] px-6 py-6 sm:px-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-5">
              <div className="inline-flex h-[76px] w-[76px] items-center justify-center border border-[#d9cfbf] bg-[linear-gradient(180deg,#1f1f1f_0_48%,#f7f3ee_48%_100%)] text-[1.35rem] font-semibold tracking-[-0.04em] text-[#fffaf2]">
                {makeInitials(displayName)}
              </div>

              <div className="space-y-2">
                <div className="font-mono text-[0.76rem] uppercase tracking-[0.16em] text-[#8d8578]">
                  Profile overview
                </div>
                <div className="text-[2.1rem] tracking-[-0.06em] text-[#201d1a]">{displayName}</div>
                <div className="text-[1rem] text-[#655f56]">{emailValue}</div>
              </div>
            </div>
          </div>
        </article>

        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.22)] px-5 py-5">
          <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
            Profile photo
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="inline-flex h-[84px] w-[84px] items-center justify-center border border-[#d9cfbf] bg-[linear-gradient(180deg,#1f1f1f_0_48%,#f7f3ee_48%_100%)] text-[1.4rem] font-semibold tracking-[-0.05em] text-[#fffaf2]">
              {makeInitials(displayName)}
            </div>

            <div className="space-y-3">
              <div className="max-w-sm text-[0.96rem] leading-7 text-[#655f56]">
                Keep your workspace recognizable with a profile photo used across the dashboard and
                shared settings screens.
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setPictureMessage("Profile photo change staged for local testing.")}
                  className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
                >
                  Upload new photo
                </button>
                <button
                  type="button"
                  onClick={() => setPictureMessage("Profile photo reset staged for local testing.")}
                  className="inline-flex h-11 items-center justify-center border border-[#dfcdc8] bg-[rgba(255,255,255,0.34)] px-4 text-[0.92rem] font-medium text-[#6a5f58] transition hover:bg-[rgba(255,245,245,0.72)] hover:text-[rgb(244,98,98)]"
                >
                  Remove photo
                </button>
              </div>
            </div>
          </div>

          {pictureMessage ? (
            <div className="mt-4 text-[0.92rem] text-[#2c8b57]">{pictureMessage}</div>
          ) : null}
        </article>
      </section>

      <section className="grid gap-5 xl:grid-cols-[1.08fr_0.92fr]">
        <article className="border border-[#e7dece] bg-[rgba(255,255,255,0.26)] px-5 py-5">
          <div className="flex flex-col gap-3 border-b border-[#e8dfd2] pb-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-[0.78rem] uppercase tracking-[0.16em] text-[#8d8578]">
                Personal details
              </div>
              <div className="mt-2 max-w-2xl text-[0.98rem] leading-7 text-[#665f57]">
                Update the details that define how your profile appears across your workspace and
                notifications.
              </div>
            </div>

            <button
              type="button"
              onClick={() => stageSave("Profile details staged for local testing.")}
              className="inline-flex h-11 items-center justify-center border border-[#d0c5b7] bg-[rgba(255,255,255,0.58)] px-4 text-[0.92rem] font-medium text-[#4b463f] transition hover:bg-[rgba(255,255,255,0.8)] hover:text-[#201d1a]"
            >
              Save changes
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <label className="block">
              <span className="text-[0.88rem] text-[#736d63]">First name</span>
              <input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                className="mt-2 h-12 w-full border border-[#e3dbcf] bg-[rgba(255,255,255,0.46)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bca98f]"
              />
            </label>

            <label className="block">
              <span className="text-[0.88rem] text-[#736d63]">Last name</span>
              <input
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                className="mt-2 h-12 w-full border border-[#e3dbcf] bg-[rgba(255,255,255,0.46)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bca98f]"
              />
            </label>

            <label className="block">
              <span className="text-[0.88rem] text-[#736d63]">Email</span>
              <input
                value={emailValue}
                onChange={(event) => setEmailValue(event.target.value)}
                className="mt-2 h-12 w-full border border-[#e3dbcf] bg-[rgba(255,255,255,0.46)] px-4 text-[0.96rem] text-[#201d1a] outline-none transition focus:border-[#bca98f]"
              />
            </label>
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
    </div>
  )
}
