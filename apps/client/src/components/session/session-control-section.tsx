import { useEffect, useState } from "react"
import { ChevronRight, Square } from "lucide-react"
import { Button } from "../ui/button"

type SessionControlPageProps = {
  next: () => void
  end: () => void
  isLastQuestion?: boolean
}

const SessionControlSection = ({ next, end, isLastQuestion = false }: SessionControlPageProps) => {
  const [confirmEnd, setConfirmEnd] = useState(false)

  useEffect(() => {
    if (!confirmEnd) return
    const timeout = window.setTimeout(() => setConfirmEnd(false), 5000)
    return () => window.clearTimeout(timeout)
  }, [confirmEnd])

  return (
    <section className="flex flex-col gap-3 rounded-2xl border-2 border-b-8 border-ink bg-card p-4">
      <div>
        <span className="section-kicker">Session controls</span>
        <p className="text-xs font-semibold text-muted-foreground">Keep the game moving for everyone.</p>
      </div>

      <Button onClick={next} className="w-full rounded-xl px-4 py-5 text-base">
        {isLastQuestion ? "Finish quiz" : "Next question"}
        <ChevronRight />
      </Button>

      {confirmEnd ? (
        <div className="grid grid-cols-2 gap-2" role="group" aria-label="Confirm end session">
          <Button
            variant="destructive"
            onClick={() => {
              setConfirmEnd(false)
              end()
            }}
            className="rounded-xl px-3 py-4 text-sm"
          >
            Confirm end
          </Button>
          <Button variant="outline" onClick={() => setConfirmEnd(false)} className="rounded-xl px-3 py-4 text-sm">
            Cancel
          </Button>
        </div>
      ) : (
        <Button
          variant="outline"
          onClick={() => setConfirmEnd(true)}
          className="w-full rounded-xl px-4 py-4 text-sm text-destructive"
        >
          <Square />
          End session
        </Button>
      )}
    </section>
  )
}

export default SessionControlSection
