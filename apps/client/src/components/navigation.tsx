import { NavLink, useLocation } from "react-router-dom"
import { ThemeToggle } from "./theme-toggle"
import { NavPills, type NavPillItem } from "./nav-pills"
import { useEffect, useState, type ReactNode } from "react"
import BrandCom from "./brand"

export type NavigationItem = NavPillItem

interface NavigationProps {
  navigationItems: NavigationItem[]
  brand?: ReactNode
  children?: ReactNode
}

const Navigation = ({ navigationItems, children }: NavigationProps) => {
  const { pathname } = useLocation()
  const isDashboard = pathname === "/dashboard" || pathname.startsWith("/dashboard/")

  const [menuOpen, setMenuOpen] = useState(false)
  const [lastPathname, setLastPathname] = useState(pathname)

  // Close the menu whenever the route changes (including browser back/forward)
  if (pathname !== lastPathname) {
    setLastPathname(pathname)
    setMenuOpen(false)
  }

  // Close the menu with the Escape key
  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false)
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [menuOpen])

  return (
    <header
      className={
        isDashboard
          ? "sticky top-2 z-50 w-full px-3 sm:top-4 sm:px-6"
          : "relative z-50 w-full"
      }
    >
      <div
        className={
          // Mobile: brand left, actions right.
          // md and up: 3 columns with equal sides so the middle stays centered.
          "mx-auto flex items-center justify-between gap-3 md:grid md:grid-cols-[1fr_auto_1fr] " +
          (isDashboard
            ? "h-14 w-full max-w-[960px] rounded-full border border-border bg-background/80 pl-4 pr-2 shadow-lg shadow-black/5 backdrop-blur-md md:h-[60px] md:pl-[22px] md:pr-3.5"
            : "h-16 w-[min(1180px,calc(100%-32px))] md:h-[88px] md:w-[min(1180px,calc(100%-48px))]")
        }
      >
        {/* Left: brand */}
        <div className="flex min-w-0 items-center justify-self-start">
          <BrandCom />
        </div>

        {/* Center: desktop navigation */}
        <div className="hidden md:block">
          {isDashboard ? (
            <NavPills items={navigationItems} />
          ) : (
            <nav
              aria-label="Main navigation"
              className="flex gap-5 font-bold text-muted-foreground lg:gap-[34px]"
            >
              {navigationItems.map((item) => (
                <NavLink
                  key={`${item.to}-${item.name}`}
                  to={item.to}
                  end={item.end ?? item.to === "/"}
                  className={({ isActive }) =>
                    "whitespace-nowrap capitalize transition-colors hover:text-primary " +
                    (isActive ? "text-primary" : "")
                  }
                >
                  {item.name}
                </NavLink>
              ))}
            </nav>
          )}
        </div>

        {/* Right: actions + mobile menu button */}
        <div className="flex shrink-0 items-center gap-[5px] justify-self-end">
          {children}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            className="inline-flex size-10 items-center justify-center rounded-full text-foreground transition-colors hover:bg-muted md:hidden"
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="size-5"
            >
              <path d={menuOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className={
            "absolute top-full mt-2 flex max-h-[calc(100dvh-96px)] flex-col gap-1 overflow-y-auto rounded-2xl border border-border bg-background p-2 font-bold text-muted-foreground shadow-lg shadow-black/10 md:hidden " +
            (isDashboard ? "inset-x-3 sm:inset-x-6" : "inset-x-4")
          }
        >
          {navigationItems.map((item) => (
            <NavLink
              key={`${item.to}-${item.name}`}
              to={item.to}
              end={item.end ?? item.to === "/"}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) =>
                "rounded-xl px-4 py-3 capitalize transition-colors hover:bg-muted hover:text-primary " +
                (isActive ? "bg-muted text-primary" : "")
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

export default Navigation
