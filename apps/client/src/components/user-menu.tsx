import { Menu } from "@base-ui/react/menu"
import { LogOut, UserRound } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/auth-context"
import { cn } from "../lib/utils"
import { useToast } from "../hooks/useToast"
import { initials } from "../utils/initials"
const UserMenu = ({ className }: { className?: string }) => {
  const { user, isLoading, logout } = useAuth()
  const {toast} = useToast()
  const navigate = useNavigate()

  if (isLoading || !user) return null

  const name = user.username || user.email

  const handleLogout = () => {
    logout()
    toast.info("Logged out", "See you soon, quizzier!")
    navigate("/")
  }

  return (
    <Menu.Root>
      <Menu.Trigger
        aria-label="Open account menu"
        className={cn(
          "flex size-10 items-center justify-center rounded-full border border-border/60 bg-background/60 p-1 transition-colors outline-none hover:bg-muted focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 data-popup-open:bg-muted",
          className
        )}
      >
        <span className="avatar size-8 shrink-0 overflow-hidden text-[11px]">
          {user.avatar ? (
            <img src={user.avatar} alt="" className="size-full object-cover" />
          ) : (
            initials(name)
          )}
        </span>
      </Menu.Trigger>

      <Menu.Portal>
        <Menu.Positioner side="bottom" align="end" sideOffset={8} className="z-50">
          <Menu.Popup className="z-50 min-w-44 origin-(--transform-origin) rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg outline-none data-[side=bottom]:slide-in-from-top-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95">
            <Menu.Item
            className={'text-center font-semibold px-2.5 py-2'}
            >
              {user.email}
              <hr />
            </Menu.Item>
            <Menu.Item
              onClick={() => navigate("/dashboard/profile")}
              className="flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-sm outline-none select-none data-highlighted:bg-accent data-highlighted:text-accent-foreground"
            >
              <UserRound className="size-4" />
              Profile
            </Menu.Item>
            <Menu.Separator className="my-1 h-px bg-border" />
            <Menu.Item
              onClick={handleLogout}
              className="flex cursor-default items-center gap-2 rounded-md px-2.5 py-2 text-sm text-destructive outline-none select-none data-highlighted:bg-destructive/10 data-highlighted:text-destructive"
            >
              <LogOut className="size-4" />
              Log out
            </Menu.Item>
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  )
}

export default UserMenu
