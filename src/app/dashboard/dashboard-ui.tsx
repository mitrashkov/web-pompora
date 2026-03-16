import { type ReactNode } from "react"

import Link from "next/link"

export const dashboardPanelClass =
  "rounded-[18px] border border-[#ebe3d8] bg-[rgba(255,255,255,0.94)] shadow-[0_8px_18px_rgba(74,52,22,0.04)]"

export const dashboardMutedTextClass = "text-sm text-[#6f6a62]"

export const dashboardPrimaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-md border border-[#111111] bg-[#171717] px-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#fffdf8]"

export const dashboardSecondaryButtonClass =
  "inline-flex h-10 items-center justify-center rounded-md border border-[#ddd5cb] bg-white px-4 text-sm font-semibold uppercase tracking-[0.14em] text-[#292723]"

export function DashboardPageIntro({
  title,
}: {
  title: string
}) {
  const parts = title.split("/").map((part) => part.trim()).filter(Boolean)
  const primary = parts[0] || title
  const secondary = parts[1] || ""

  return (
    <section className="flex justify-center px-2 pb-3 pt-2">
      <div className="flex w-full max-w-[20rem] flex-col items-center gap-2">
        <div className="inline-flex items-center gap-3 text-[0.96rem] tracking-[-0.035em] text-[#6f6a62]">
          <span>{primary}</span>
          {secondary ? (
            <>
              <span className="text-[#b5aa99]">/</span>
              <span className="text-[#2b2723]">{secondary}</span>
            </>
          ) : null}
        </div>
        <span className="h-px w-full bg-[linear-gradient(90deg,rgba(217,207,191,0)_0%,rgba(217,207,191,0.95)_20%,rgba(217,207,191,0.95)_80%,rgba(217,207,191,0)_100%)]" />
      </div>
    </section>
  )
}

export function DashboardPanel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title: string
  description?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`${dashboardPanelClass} ${className}`}>
      <div className="flex flex-col gap-3 border-b border-[#eee5da] px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="text-sm font-semibold text-[#35322d]">{title}</div>
          {description ? (
            <div className="mt-1 text-sm text-[#8a857d]">{description}</div>
          ) : null}
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

export function DashboardStatCard({
  label,
  value,
  helper,
}: {
  label: string
  value: string
  helper: string
}) {
  return (
    <article className={`${dashboardPanelClass} p-5`}>
      <div className="text-sm font-semibold text-[#35322d]">{label}</div>
      <div className="mt-3 text-[2rem] font-semibold tracking-[-0.06em] text-[#24231f]">
        {value}
      </div>
      <div className="mt-2 text-sm text-[#6f6a62]">{helper}</div>
    </article>
  )
}

export function DashboardActionLink({
  href,
  label,
  primary = false,
}: {
  href: string
  label: string
  primary?: boolean
}) {
  return (
    <Link
      href={href}
      className={primary ? dashboardPrimaryButtonClass : dashboardSecondaryButtonClass}
    >
      {label}
    </Link>
  )
}
