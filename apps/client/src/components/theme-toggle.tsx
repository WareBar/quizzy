import { Moon, Sun } from "lucide-react"
import { Button } from "./ui/button"
import { useTheme } from "../context/theme-context"
import { cn } from "../lib/utils"


export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const next = theme === "dark" ? "light" : "dark"

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={() => setTheme(next)}
      title={`Switch to ${next} mode`}
      aria-label={`Switch to ${next} mode`}
      className={cn(
        "rounded-full text-foreground transition-colors hover:bg-accent hover:text-accent-foreground",
        className
      )}
    >
      <Sun className="text-primary size-5 rotate-0 scale-100 transition-all duration-300 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute size-5 rotate-90 scale-0 transition-all duration-300 dark:rotate-0 dark:scale-100" />
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}