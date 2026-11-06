import { NavLink } from "react-router-dom"

import { cn } from "../lib/utils"
import type { LucideIcon } from "lucide-react"

export interface NavPillItem {
  name: string
  to: string
  icon?: LucideIcon
  /** Match the route exactly (use for index routes like "/dashboard") */
  end?: boolean
}

interface NavPillsProps {
  items: NavPillItem[]
  className?: string
  ariaLabel?: string
}

/**
 * Pill-style tabs built on NavLink. The active route gets a raised pill.
 * Reusable anywhere you need route-based tabs.
 */
export function NavPills({
  items,
  className,
  ariaLabel = "Main navigation",
}: NavPillsProps) {
  return (
    <nav
      aria-label={ariaLabel}
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-muted p-1",
        className
      )}
    >
      {
        items.map((item, index)=>{
          const Icon = item.icon
          return (
            <NavLink
              key={index}
              to={item.to}
              end={item.end ?? item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors flex items-center gap-2",
                  isActive
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                )
              }
            >
              {
                Icon &&
                <Icon className="size-4 shrink-0" stroke="currentColor" aria-hidden="true" />
              }
              {item.name}
            </NavLink>
          )
        })
      }
      {/* {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end ?? item.to === "/"}
          className={({ isActive }) =>
            cn(
              "rounded-full px-4 py-1.5 text-sm font-semibold capitalize transition-colors",
              isActive
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )
          }
        >
          {item.name}
        </NavLink>
      ))} */}
    </nav>
  )
}