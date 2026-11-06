import { NavLink, useLocation } from "react-router-dom"
import { ThemeToggle } from "./theme-toggle"
import { NavPills, type NavPillItem } from "./nav-pills"
import { type ReactNode } from "react"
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

  return (
    <header
      className={
        isDashboard ? "sticky top-4 z-50 w-full px-6" : "w-full"
      }
    >
      <div
        className={
          // 3 columns: equal side columns (1fr) keep the middle one perfectly centered
          "mx-auto grid grid-cols-[1fr_auto_1fr] items-center " +
          (isDashboard
            ? "h-[60px] w-[min(960px,100%)] rounded-full border border-border bg-background/80 pl-[22px] pr-3.5 shadow-lg shadow-black/5 backdrop-blur-md"
            : "h-[88px] w-[min(1180px,calc(100%-48px))]")
        }
      >
        {/* Left: brand */}
        <div className="flex items-center justify-self-start">
          <BrandCom/>
        </div>

        {/* Center: pill tabs on the dashboard, plain links elsewhere */}
        {isDashboard ? (
          <NavPills items={navigationItems} />
        ) : (
          <nav
            aria-label="Main navigation"
            className="flex gap-[18px] font-bold text-muted-foreground md:gap-[34px]"
          >
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end ?? item.to === "/"}
                className={({ isActive }) =>
                  "capitalize transition-colors hover:text-primary " +
                  (isActive ? "text-primary" : "")
                }
              >
                {item.name}
              </NavLink>
            ))}
          </nav>
        )}

        {/* Right: actions */}
        <div className="flex items-center gap-[5px] justify-self-end">
          {children}
          <ThemeToggle />
        </div>
      </div>
    </header>
  )
}

export default Navigation