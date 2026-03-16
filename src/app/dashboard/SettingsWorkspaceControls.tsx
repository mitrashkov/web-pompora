"use client"

import Link from "next/link"
import { useState } from "react"

import { dashboardPanelClass } from "@/app/dashboard/dashboard-ui"

type Props = {
  email: string
  plan: string
}

export default function SettingsWorkspaceControls({
  email,
  plan,
}: Props) {
  const [profileSaved, setProfileSaved] = useState(false)
  const [securityMessage, setSecurityMessage] = useState<string | null>(null)
  const [pictureMessage, setPictureMessage] = useState<string | null>(null)

  return (
    <div className="grid gap-4">
      <section className={`${dashboardPanelClass} p-5`}>
        <div className="flex flex-col gap-3 border-b border-[#eee5da] pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="text-sm font-semibold text-[#35322d]">Profile management</div>
            <div className="mt-1 text-sm text-[#8a857d]">
              Change your name and profile picture.
            </div>
          </div>
          <button
            type="button"
            onClick={() => setProfileSaved(true)}
            className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
          >
            Save profile
          </button>
        </div>
        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <div>
            <label className="text-sm font-medium text-[#35322d]">Name</label>
            <input
              defaultValue="Alex"
              className="mt-2 w-full rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-[#35322d]">Email</label>
            <input
              defaultValue={email}
              className="mt-2 w-full rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-3 text-sm"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-[#35322d]">Profile picture</label>
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-[14px] border border-[#ece3d6] bg-[#faf7f2] px-4 py-3">
              <div className="h-12 w-12 rounded-full border border-[#ddd5cb] bg-[linear-gradient(180deg,#1f1f1f_0_48%,#f7f3ee_48%_100%)]" />
              <button
                type="button"
                onClick={() => setPictureMessage("Profile picture updated for local testing.")}
                className="inline-flex h-9 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-3 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
              >
                Change picture
              </button>
            </div>
          </div>
        </div>
        <div className="mt-4 text-sm text-[#6f6a62]">Current plan: <span className="font-semibold capitalize text-[#24231f]">{plan}</span></div>
        {pictureMessage ? (
          <div className="mt-3 text-sm text-[#2c8b57]">{pictureMessage}</div>
        ) : null}
        {profileSaved ? (
          <div className="mt-3 text-sm text-[#2c8b57]">Profile changes staged for local testing.</div>
        ) : null}
      </section>

      <section className={`${dashboardPanelClass} p-5`}>
        <div className="border-b border-[#eee5da] pb-4">
          <div className="text-sm font-semibold text-[#35322d]">Security</div>
          <div className="mt-1 text-sm text-[#8a857d]">
            Review account protection tools and access settings.
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSecurityMessage("2FA setup started for local testing.")}
            className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
          >
            Enable 2FA
          </button>
          <button
            type="button"
            onClick={() => setSecurityMessage("Password change flow opened for local testing.")}
            className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
          >
            Change password
          </button>
          <button
            type="button"
            onClick={() => setSecurityMessage("Session review requested for local testing.")}
            className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
          >
            Review sessions
          </button>
        </div>
        {securityMessage ? (
          <div className="mt-3 text-sm text-[#2c8b57]">{securityMessage}</div>
        ) : null}
      </section>

      <div className="flex flex-wrap gap-2">
        <Link
          href="https://billing.pompora.dev"
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
        >
          Billing information
        </Link>
        <Link
          href="https://docs.pompora.dev"
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
        >
          Documentation
        </Link>
        <Link
          href="https://help.pompora.dev"
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.12em] text-[#292723]"
        >
          Help center
        </Link>
      </div>
    </div>
  )
}
