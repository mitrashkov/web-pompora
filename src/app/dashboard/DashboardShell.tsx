"use client"

import { type ReactNode, useState } from "react"

import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  CalendarDays,
  ChevronDown,
  ChevronUp,
  CircleDot,
  type LucideIcon,
  LogOut,
  Megaphone,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react"

import styles from "./dashboard.module.css"

type DashboardShellProps = {
  children: ReactNode
  displayName: string
  email: string
}

type NavItem = {
  label: string
  href?: string
}

const resourceLinks = [
  { label: "Billing", href: "https://billing.pompora.dev" },
  { label: "Documentation", href: "https://docs.pompora.dev" },
  { label: "Help Center", href: "https://help.pompora.dev" },
]

const navGroups: Array<{
  label: string
  icon: LucideIcon
  items: NavItem[]
}> = [
  {
    label: "Overview",
    icon: CircleDot,
    items: [
      { label: "Usage", href: "/dashboard/usage" },
      { label: "Credits", href: "/dashboard/credits" },
      { label: "Plan", href: "/dashboard/plan" },
      { label: "API Keys", href: "/dashboard/api-keys" },
    ],
  },
  {
    label: "Settings",
    icon: CalendarDays,
    items: [
      { label: "Profile", href: "/dashboard/profile" },
      { label: "Security", href: "/dashboard/security" },
    ],
  },
]

export default function DashboardShell({
  children,
  displayName,
  email,
}: DashboardShellProps) {
  const pathname = usePathname()
  const [accountOpen, setAccountOpen] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)

  return (
    <div className={styles.page}>
      <div className={`${styles.frame} ${sidebarCollapsed ? styles.frameCollapsed : ""}`}>
        <aside className={`${styles.sidebar} ${sidebarCollapsed ? styles.sidebarCollapsed : ""}`}>
          <div>
            <div className={styles.brand}>
              <div className={styles.brandMark}>
                <Image
                  src="/pompora_logo_transparent.svg"
                  alt="Pompora"
                  width={72}
                  height={72}
                  className={styles.brandLogo}
                  priority
                />
              </div>
              <button
                type="button"
                className={styles.sidebarToggle}
                onClick={() => setSidebarCollapsed((value) => !value)}
                aria-label={sidebarCollapsed ? "Show navigation" : "Hide navigation"}
                aria-expanded={!sidebarCollapsed}
              >
                {sidebarCollapsed ? (
                  <PanelLeftOpen className={styles.sidebarToggleIcon} strokeWidth={1.8} />
                ) : (
                  <PanelLeftClose className={styles.sidebarToggleIcon} strokeWidth={1.8} />
                )}
              </button>
            </div>

            <nav className={styles.navGroups} aria-label="Dashboard">
              {navGroups.map((group) => {
                const GroupIcon = group.icon

                return (
                  <div className={styles.navGroup} key={group.label}>
                    <div className={styles.navLabel}>
                      <GroupIcon className={styles.navLabelIcon} strokeWidth={1.8} />
                      <span>{group.label}</span>
                    </div>

                    <div className={styles.navTrack}>
                      {group.items.map((item) => {
                        const isActive = item.href
                          ? pathname === item.href
                          : false

                        if (!item.href) {
                          return (
                            <span
                              key={item.label}
                              className={`${styles.navItem} ${styles.navItemMuted}`}
                            >
                              {item.label}
                            </span>
                          )
                        }

                        return (
                          <Link
                            key={item.label}
                            href={item.href}
                            className={`${styles.navItem} ${
                              isActive ? styles.navItemActive : ""
                            }`}
                          >
                            <span>{isActive ? `../ ${item.label}` : item.label}</span>
                          </Link>
                        )
                      })}
                    </div>
                  </div>
                )
              })}

              <div className={styles.navGroup}>
                <div className={styles.navLabel}>
                  <Megaphone className={styles.navLabelIcon} strokeWidth={1.8} />
                  <span>Other</span>
                </div>

                <div className={styles.quickLinks}>
                  {resourceLinks.map((item) => (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className={styles.quickLink}
                    >
                      {item.label}
                    </a>
                  ))}
                </div>
              </div>
            </nav>
          </div>

          <div className={styles.accountShell}>
            {accountOpen ? (
              <div className={styles.accountPanel}>
                <div className={styles.accountLinks}>
                  <a
                    href="https://pompora.dev/referrals"
                    target="_blank"
                    rel="noreferrer"
                    className={styles.accountLink}
                  >
                    <span>Referrals</span>
                  </a>
                  <Link href="/dashboard/security" className={styles.accountLink}>
                    <span>Sessions</span>
                  </Link>
                  <form action="/api/logout" method="post" className={styles.accountLogoutForm}>
                    <button
                      type="submit"
                      className={`${styles.accountLogoutButton} ${styles.accountLogoutDanger}`}
                    >
                      <LogOut className={styles.accountLinkIcon} strokeWidth={1.8} />
                      <span>Log out</span>
                    </button>
                  </form>
                </div>
              </div>
            ) : null}

            <div className={styles.accountIdentity}>
              <button
                type="button"
                className={styles.accountIdentityButton}
                onClick={() => setAccountOpen((open) => !open)}
                aria-expanded={accountOpen}
              >
                <div className={styles.accountAvatar}>{displayName.charAt(0).toUpperCase()}</div>
                <div className={styles.accountIdentityText}>
                  <div className={styles.accountIdentityName}>{displayName}</div>
                  <div className={styles.accountIdentityEmail}>{email}</div>
                </div>
                <span className={styles.accountIdentityToggle} aria-hidden="true">
                  {accountOpen ? (
                    <ChevronUp className={styles.accountToggleIcon} strokeWidth={1.8} />
                  ) : (
                    <ChevronDown className={styles.accountToggleIcon} strokeWidth={1.8} />
                  )}
                </span>
              </button>
            </div>
          </div>
        </aside>

        <main className={styles.workspace}>
          <div className={styles.content}>{children}</div>
        </main>
      </div>
    </div>
  )
}
