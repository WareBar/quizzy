import type { RoomSnapshot } from "@quizzy/shared"
import { Users } from "lucide-react"
import QuestionTimer from "./question-timer"
import LeaderboardSection from "../leaderboard"
import SessionControlSection from "./session-control-section"
import { Heading } from "../ui/heading"

type HostSectionProps = {
  timer: number | null
  snapshot: RoomSnapshot
  connected: boolean
  next: () => void
  end: () => void
}

const HostSection = ({ timer, snapshot, connected, next, end }: HostSectionProps) => {
  const question = snapshot.currentQuestion
  const index = question?.index ?? 0
  const total = question?.total ?? 0
  const progress = total > 0 ? ((index + 1) / total) * 100 : 0
  const isUrgent = timer !== null && timer <= 5
  const isWarning = timer !== null && timer > 5 && timer <= 10

  return (
    <section className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="rounded-2xl border-2 border-b-8 border-ink bg-card p-5 text-card-foreground md:p-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="section-kicker">Host view</span>
            <Heading level={3}>Question {total ? index + 1 : 0} of {total}</Heading>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-extrabold ${
                connected
                  ? "border-success/30 bg-success/10 text-success"
                  : "border-(--line) text-muted-foreground"
              }`}
            >
              <span className={`size-2 rounded-full ${connected ? "animate-pulse bg-success" : "bg-muted-foreground"}`} />
              {connected ? "Live" : "Reconnecting"}
            </span>

            <div
              className={`flex items-center rounded-full border px-2 text-sm font-extrabold ${
                isUrgent
                  ? "border-destructive/40 bg-destructive/10"
                  : isWarning
                    ? "border-amber-400/50 bg-amber-400/10"
                    : "border-(--line)"
              }`}
              aria-live="polite"
            >
              <QuestionTimer
                timer={timer}
                className={isUrgent ? "text-destructive" : isWarning ? "text-amber-600" : undefined}
              />
            </div>
          </div>
        </div>

        <div className="mb-7 h-1.5 overflow-hidden rounded-full bg-(--soft-line)" aria-hidden="true">
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="mb-7 text-center font-heading text-2xl font-black leading-snug md:text-3xl">
          {question?.questionText ?? "Waiting for the next question..."}
        </p>

        <ol className="grid gap-3 sm:grid-cols-2">
          {question?.choices.map((choice, choiceIndex) => (
            <li
              key={choice.id}
              className="flex min-h-18 items-center gap-3 rounded-xl border-2 border-b-4 border-(--line) bg-background px-4 py-3"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-(--lavender) text-sm font-black text-(--primary-dark)">
                {String.fromCharCode(65 + choiceIndex)}
              </span>
              <span className="text-base font-bold">{choice.choiceText}</span>
            </li>
          ))}
        </ol>

        <p className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-muted-foreground">
          <Users size={16} />
          {snapshot.participants.length} {snapshot.participants.length === 1 ? "player" : "players"} answering on their devices
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <SessionControlSection
          next={next}
          end={end}
          isLastQuestion={total > 0 && index + 1 === total}
        />
        <LeaderboardSection label="LIVE STANDINGS" leaderboard={snapshot.leaderboard} />
      </div>
    </section>
  )
}

export default HostSection
