import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { X, PartyPopper, Sparkles, BellRing, HeartCrack, Rocket } from "lucide-react"
import { cn } from "../../lib/utils"
import { useToast } from "../../hooks/useToast"
import type { Toast } from "../../context/toast-context"

type ToastKind = NonNullable<Toast["type"]>

// card fill, rotation, icon tile colours, icon: one entry per type
const tones: Record<ToastKind, { card: string; tile: string; Icon: typeof Sparkles }> = {
  success: {
    card: "bg-(--sage)",
    tile: "bg-(--success) text-background -rotate-4",
    Icon: PartyPopper,
  },
  info: {
    card: "bg-(--lavender)",
    tile: "bg-(--primary) text-background rotate-3",
    Icon: Rocket,
  },
  warning: {
    card: "bg-(--cream)",
    tile: "bg-(--gold) text-(--ink) -rotate-3",
    Icon: BellRing,
  },
  error: {
    card: "bg-(--peach)",
    tile: "bg-(--error) text-background rotate-4",
    Icon: HeartCrack,
  },
}

type ToastItemProps = Toast & { onRemove: (id: string) => void }

function ToastItem({
  id,
  title,
  description,
  type = "info",
  duration = 4200,
  onRemove,
}: ToastItemProps) {
  const [visible, setVisible] = useState(false)
  const [leaving, setLeaving] = useState(false)
  const [paused, setPaused] = useState(false)

  const leavingRef = useRef(false)
  const remaining = useRef(duration)
  const startedAt = useRef(0)

  const { card, tile, Icon } = tones[type]

  const dismiss = useCallback(() => {
    if (leavingRef.current) return
    leavingRef.current = true
    setLeaving(true)
    window.setTimeout(() => onRemove(id), 300)
  }, [id, onRemove])

  // enter animation
  useEffect(() => {
    const raf = requestAnimationFrame(() => setVisible(true))
    return () => cancelAnimationFrame(raf)
  }, [])

  // auto-dismiss that pauses on hover and resumes with the time left
  useEffect(() => {
    if (paused || leaving || !Number.isFinite(duration)) return
    startedAt.current = Date.now()
    const timer = window.setTimeout(dismiss, remaining.current)
    return () => {
      window.clearTimeout(timer)
      remaining.current -= Date.now() - startedAt.current
    }
  }, [paused, leaving, duration, dismiss])

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className={cn(
        "pointer-events-auto flex w-full flex-col overflow-hidden rounded-2xl border-[2.5px] border-foreground text-foreground shadow-[5px_5px_0_var(--foreground)] transition-all duration-300 ease-out sm:w-90",
        card,
        visible && !leaving ? "translate-x-0 opacity-100" : "translate-x-full opacity-0",
      )}
    >
      {/* Body */}
      <div className="flex items-center gap-3.5 px-4 py-3.5">
        {/* Sticker icon tile */}
        <div
          className={cn(
            "grid size-10.5 shrink-0 place-items-center rounded-xl border-[2.5px] border-foreground shadow-[2px_2px_0_var(--foreground)]",
            tile,
          )}
        >
          <Icon className="size-5.5" strokeWidth={2.3} aria-hidden="true" />
        </div>

        {/* Text */}
        <div className="min-w-0 flex-1">
          <p className="text-sm leading-tight font-extrabold tracking-tight">{title}</p>
          {description && (
            <p className="mt-0.5 text-xs leading-snug font-semibold text-foreground/75">
              {description}
            </p>
          )}
        </div>

        {/* Close */}
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close toast"
          className="grid size-7 shrink-0 place-items-center self-start rounded-[9px] border-2 border-foreground bg-card text-foreground transition-colors hover:bg-foreground hover:text-background"
        >
          <X className="size-3.5" strokeWidth={3} aria-hidden="true" />
        </button>
      </div>

      {/* Chunky progress strip */}
      {Number.isFinite(duration) && (
        <div className="h-2 border-t-[2.5px] border-foreground bg-card/60">
          <div
            className="h-full origin-left bg-foreground"
            style={{
              animation: `toast-shrink ${duration}ms linear forwards`,
              animationPlayState: paused ? "paused" : "running",
            }}
          />
        </div>
      )}
    </div>
  )
}

export function Toaster() {
  const { toasts, removeToast } = useToast()

  return createPortal(
    <>
      <style>{`
        @keyframes toast-shrink {
          from { transform: scaleX(1); }
          to   { transform: scaleX(0); }
        }
      `}</style>
      <div
        aria-live="polite"
        className="pointer-events-none fixed top-21 right-3 left-3 z-9999 flex flex-col items-end gap-3.5 sm:top-25 sm:right-6 sm:left-auto"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} {...toast} onRemove={removeToast} />
        ))}
      </div>
    </>,
    document.body,
  )
}