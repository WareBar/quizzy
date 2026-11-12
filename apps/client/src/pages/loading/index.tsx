import { Suspense, use, useState, type ReactNode } from "react"

import {
  InlineLoader,
  MascotProgress,
  OverlayLoader,
  PageLoader,
  SectionLoader,
} from "../../components/loading"
import { Button } from "../../components/ui/button"
import {Heading} from "../../components/ui/heading"

function Demo({
  title,
  description,
  children,
}: {
  title: string
  description: string
  children: ReactNode
}) {
  return (
    <section className="rounded-[32px] border border-border bg-card p-6 shadow-[var(--shadow-soft)] sm:p-8">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <Heading level={3} className="text-xl">
          {title}
        </Heading>
        <p className="text-[10px] font-black uppercase tracking-[0.14em] text-muted-foreground">
          {description}
        </p>
      </div>
      {children}
    </section>
  )
}

function DelayedContent({ promise }: { promise: Promise<void> }) {
  use(promise)

  return (
    <div className="rounded-2xl border border-border bg-[var(--sage)] p-6 text-center">
      <p className="text-sm font-black text-[var(--success)]">Quiz loaded</p>
      <p className="mt-1 text-xs font-semibold text-muted-foreground">
        The question is ready to play.
      </p>
    </div>
  )
}

export default function LoadingShowcasePage() {
  const [overlayOpen, setOverlayOpen] = useState(false)
  const [progress, setProgress] = useState(45)
  const [promise, setPromise] = useState<Promise<void> | null>(null)

  function previewOverlay() {
    setOverlayOpen(true)
    window.setTimeout(() => setOverlayOpen(false), 3200)
  }

  function runSuspenseDemo() {
    setPromise(
      new Promise<void>((resolve) => window.setTimeout(resolve, 1600))
    )
  }

  return (
    <div className="relative overflow-hidden bg-background px-4 py-16 sm:px-6 lg:py-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 top-24 h-64 w-64 rounded-full bg-[var(--lavender)] opacity-50 dark:opacity-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-1/3 h-72 w-72 rotate-12 rounded-[56px] bg-[var(--peach)] opacity-40 dark:opacity-10"
      />

      <div className="relative mx-auto flex w-full max-w-4xl flex-col gap-6">
        <header className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full bg-[var(--cream)] px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.14em] text-[#8b6a2e] dark:text-foreground">
            Component gallery
          </span>
          <Heading level={1} className="mt-4 text-[clamp(36px,6vw,52px)]">
            Loading states that still feel like Quizzy.
          </Heading>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Five mascot-powered loaders built from the existing tokens. Drop in a
            full page, a section, an inline row, a progress bar or a blocking
            overlay.
          </p>
        </header>

        <Demo title="PageLoader" description="Full page · default export">
          <div className="overflow-hidden rounded-[28px] border border-border bg-background">
            <PageLoader className="min-h-[420px] py-12" />
          </div>
        </Demo>

        <Demo title="SectionLoader" description="Inside a panel">
          <SectionLoader label="Loading your recent quizzes…" />
        </Demo>

        <Demo title="InlineLoader" description="Buttons and tight rows">
          <div className="flex flex-wrap items-center gap-6">
            <InlineLoader />
            <InlineLoader label="Saving answer…" size="md" />
            <InlineLoader label="Checking…" size="lg" />
          </div>
        </Demo>

        <Demo title="MascotProgress" description="Determinate or indeterminate">
          <div className="flex flex-col items-start gap-6">
            <MascotProgress value={progress} label="Loading question" />
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={progress}
                onChange={(event) => setProgress(Number(event.target.value))}
                aria-label="Progress value"
                className="h-2 w-48 cursor-pointer appearance-none rounded-full bg-muted accent-[var(--primary)]"
              />
              <span className="text-xs font-black text-muted-foreground">
                {progress}%
              </span>
              <Button variant="outline" size="sm" onClick={() => setProgress(0)}>
                Reset
              </Button>
            </div>
            <MascotProgress label="Building your quiz" />
          </div>
        </Demo>

        <Demo title="OverlayLoader" description="Blocking a screen or dialog">
          <div className="flex flex-col items-start gap-4">
            <p className="max-w-md text-sm text-muted-foreground">
              Blocks the page while keeping the context visible behind a soft
              blur. This preview closes itself after a moment.
            </p>
            <Button onClick={previewOverlay}>Preview overlay</Button>
          </div>
          <OverlayLoader open={overlayOpen} label="Hosting your game" />
        </Demo>

        <Demo title="React.Suspense" description="Drop-in fallback">
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Button variant="secondary" onClick={runSuspenseDemo}>
                {promise ? "Run it again" : "Run Suspense demo"}
              </Button>
              <span className="text-xs font-semibold text-muted-foreground">
                Resolves after 1.6s
              </span>
            </div>
            {promise ? (
              <Suspense fallback={<SectionLoader label="Fetching your next quiz…" />}>
                <DelayedContent promise={promise} />
              </Suspense>
            ) : (
              <div className="rounded-2xl border border-dashed border-border bg-muted/40 p-6 text-center text-sm font-semibold text-muted-foreground">
                The fallback appears here while the promise resolves.
              </div>
            )}
          </div>
        </Demo>
      </div>
    </div>
  )
}
