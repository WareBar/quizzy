import {
  Component,
  useEffect,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react"

import { cn } from "../lib/utils"
import Mascot from "./mascot"

export type LoaderSize = "sm" | "md" | "lg"

export interface LoaderProps {
  size?: LoaderSize
  label?: string
  subLabel?:string
  className?: string
}

const mascotBox: Record<LoaderSize, number> = { sm: 88, md: 148, lg: 248 }
const mascotScale: Record<LoaderSize, number> = { sm: 0.22, md: 0.38, lg: 0.62 }
const markSize: Record<LoaderSize, string> = {
  sm: "size-4",
  md: "size-5",
  lg: "size-7",
}
const inlineText: Record<LoaderSize, string> = {
  sm: "text-xs",
  md: "text-sm",
  lg: "text-base",
}

function LoaderSpinner({ size = "md" }: { size?: LoaderSize }) {
  const dimensions: Record<LoaderSize, string> = {
    sm: "size-4 border-2",
    md: "size-6 border-[3px]",
    lg: "size-8 border-[3px]",
  }

  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block animate-spin rounded-full border-primary/25 border-t-primary",
        dimensions[size]
      )}
    />
  )
}

class LoaderBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

function MascotVisual({
  size = "md",
  className,
}: {
  size?: LoaderSize
  className?: string
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative shrink-0 overflow-hidden", className)}
      style={{ width: mascotBox[size], height: mascotBox[size] }}
    >
      <LoaderBoundary fallback={<LoaderSpinner size={size} />}>
        <div
          className="absolute left-1/2 top-1/2"
          style={{
            width: 480,
            height: 480,
            transform: `translate(-50%, -50%) scale(${mascotScale[size]})`,
          }}
        >
          <Mascot style={{ width: 480, height: 480, minHeight: 0 } as CSSProperties} />
        </div>
      </LoaderBoundary>
    </div>
  )
}

function MascotMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path
        d="M11.5 14.5C8.8 11.6 8.6 6.4 11.2 5.6c2.2-.7 3.4 3.8 3.6 6.6"
        fill="var(--sage)"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M28.5 14.5c2.7-2.9 2.9-8.1.3-8.9-2.2-.7-3.4 3.8-3.6 6.6"
        fill="var(--sage)"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M8 23a12 11.5 0 0 1 24 0c0 6.4-5.4 10.5-12 10.5S8 29.4 8 23Z"
        fill="var(--sage)"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M13 22.5a7 6 0 0 1 14 0c0 3.6-3.1 6-7 6s-7-2.4-7-6Z"
        fill="#f7f0dd"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <path
        d="M16.5 22h.01M23.5 22h.01"
        stroke="currentColor"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M18 25.2c1.1 1.1 2.9 1.1 4 0"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  )
}

function LoaderStatus({
  label,
  className,
  children,
}: {
  label: string
  className?: string
  children: ReactNode
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  )
}

function BouncingDots({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("flex items-end gap-1.5", className)}>
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-300ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary [animation-delay:-150ms]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-primary" />
    </span>
  )
}

export function PageLoader({
  size = "lg",
  label = "Loading Quizzy…",
  subLabel = "Warming up the questions and sharpening the pencils.",
  className,
}: LoaderProps) {
  return (
    <LoaderStatus
      label={label}
      className={cn(
        "flex min-h-[60vh] w-full flex-col items-center justify-center gap-6 bg-background px-6 py-20 text-center",
        className
      )}
    >
      <div aria-hidden="true" className="flex flex-col items-center gap-5">
        <div className="relative flex items-center justify-center">
          <div className="absolute h-44 w-44 rounded-full border-2 border-dashed border-border sm:h-56 sm:w-56" />
          <MascotVisual size={size} />
        </div>
        <BouncingDots />
        <div>
          <p className="text-lg font-black tracking-tight text-foreground">{label}</p>
          <p className="mt-1 text-sm font-semibold text-muted-foreground">
            {subLabel}
          </p>
        </div>
      </div>
    </LoaderStatus>
  )
}

export function SectionLoader({
  size = "md",
  label = "Loading this section…",
  className,
}: LoaderProps) {
  return (
    <LoaderStatus
      label={label}
      className={cn(
        "flex w-full flex-col items-center justify-center gap-5 rounded-[28px] border border-border bg-card px-6 py-10 text-center shadow-[var(--shadow-soft)]",
        className
      )}
    >
      <div aria-hidden="true" className="flex w-full flex-col items-center gap-5">
        <MascotVisual size={size} />
        <div className="w-full max-w-xs">
          <p className="text-sm font-black text-foreground">{label}</p>
          <div className="mt-4 flex flex-col gap-2">
            <span className="h-2.5 w-full animate-pulse rounded-full bg-muted" />
            <span className="h-2.5 w-4/5 animate-pulse rounded-full bg-muted [animation-delay:150ms]" />
            <span className="h-2.5 w-3/5 animate-pulse rounded-full bg-muted [animation-delay:300ms]" />
          </div>
        </div>
      </div>
    </LoaderStatus>
  )
}

export function InlineLoader({
  size = "sm",
  label = "Loading…",
  className,
}: LoaderProps) {
  return (
    <LoaderStatus
      label={label}
      className={cn("inline-flex items-center gap-2.5 text-primary", className)}
    >
      <span aria-hidden="true" className="flex items-center gap-2.5">
        <LoaderBoundary fallback={<LoaderSpinner size={size} />}>
          <MascotMark className={cn(markSize[size], "animate-[pulse_1.6s_ease-in-out_infinite]")} />
        </LoaderBoundary>
        <span className={cn("font-extrabold text-muted-foreground", inlineText[size])}>
          {label}
        </span>
        <BouncingDots className="gap-0.5" />
      </span>
    </LoaderStatus>
  )
}

export function MascotProgress({
  value,
  size = "md",
  label = "Loading…",
  className,
}: LoaderProps & { value?: number }) {
  const clamped =
    value === undefined ? undefined : Math.min(100, Math.max(0, value))
  const statusLabel =
    clamped === undefined ? label : `${label} ${Math.round(clamped)}%`

  return (
    <LoaderStatus
      label={statusLabel}
      className={cn(
        "flex w-full max-w-sm flex-col items-center gap-5 rounded-[28px] border border-border bg-card p-6 text-center shadow-[var(--shadow-soft)]",
        className
      )}
    >
      <MascotVisual size={size} />
      <div className="w-full">
        <div className="mb-2 flex items-center justify-between text-[11px] font-black uppercase tracking-[0.12em] text-muted-foreground">
          <span aria-hidden="true">{label}</span>
          <span aria-hidden="true" className="text-primary">
            {clamped === undefined ? "…" : `${Math.round(clamped)}%`}
          </span>
        </div>
        <div
          role="progressbar"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clamped}
          aria-valuetext={
            clamped === undefined ? undefined : `${Math.round(clamped)} percent`
          }
          className="h-3 w-full overflow-hidden rounded-full bg-muted"
        >
          {clamped === undefined ? (
            <span className="loader-indeterminate block h-full w-1/3 rounded-full bg-primary" />
          ) : (
            <span
              className="block h-full rounded-full bg-primary transition-[width] duration-500 ease-out"
              style={{ width: `${clamped}%` }}
            />
          )}
        </div>
      </div>
    </LoaderStatus>
  )
}

export function OverlayLoader({
  messages = [
    "Shuffling the answer cards…",
    "Polishing the leaderboard…",
    "Waking up the mascot…",
  ],
  open = true,
  size = "md",
  label = "Loading…",
  className,
}: LoaderProps & { messages?: string[]; open?: boolean }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (!open || messages.length < 2) return
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % messages.length)
    }, 2200)
    return () => window.clearInterval(timer)
  }, [open, messages.length])

  if (!open) return null

  const message = messages[index] ?? label

  return (
    <LoaderStatus
      label={`${label} ${message}`}
      className={cn(
        "fixed inset-0 z-50 flex items-center justify-center bg-background/80 p-6 backdrop-blur-sm",
        className
      )}
    >
      <div aria-hidden="true" className="flex w-full max-w-sm flex-col items-center gap-4 rounded-[32px] border border-border bg-card p-8 text-center shadow-[var(--shadow)]">
        <MascotVisual size={size} />
        <p className="text-lg font-black text-foreground">{label}</p>
        <p
          key={message}
          className="min-h-5 animate-[fadeIn_350ms_ease-out] text-sm font-semibold text-muted-foreground"
        >
          {message}
        </p>
        <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-muted">
          <span className="loader-indeterminate block h-full w-1/3 rounded-full bg-primary" />
        </div>
      </div>
    </LoaderStatus>
  )
}

export default PageLoader
