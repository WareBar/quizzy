import CardDialogs from "./card-dialog"
import { difficultyOptions, QUESTION_COUNTS, type DifficultyType } from "@quizzy/shared"
import type { FormEvent } from "react"
import { RadioGroup, RadioGroupItem } from "./ui/radio-group"
import { Button } from "./ui/button"
import { ArrowRight, Check, Flame, Gamepad2, Leaf, ListChecks, Zap } from "lucide-react"
import { cn } from "cn"

type DifficultyDialogsProps = {
  open?: boolean
  onOpenChange: (open: boolean) => void
  category: {
    id: string
    name: string
  }
  difficulty: DifficultyType | null
  onDifficultyChange: (difficulty: DifficultyType) => void
  onSubmit: () => void
  isSubmitting?: boolean
}

const difficultyTones: Record<
  DifficultyType,
  { card: string; tile: string; Icon: typeof Zap }
> = {
  EASY: {
    card: "bg-(--sage)",
    tile: "bg-(--success) text-background -rotate-3",
    Icon: Leaf,
  },
  MEDIUM: {
    card: "bg-(--lavender)",
    tile: "bg-(--primary) text-background rotate-3",
    Icon: Zap,
  },
  HARD: {
    card: "bg-(--peach)",
    tile: "bg-(--error) text-background rotate-4",
    Icon: Flame,
  },
}

const DifficultyDialogs = ({
  open = false,
  onOpenChange,
  category,
  difficulty,
  onDifficultyChange,
  onSubmit,
  isSubmitting = false,
}: DifficultyDialogsProps) => {
  const numberOfQuestion = difficulty ? QUESTION_COUNTS[difficulty] ?? null : null

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <CardDialogs open={open} onOpenChange={onOpenChange}
    >
      <div className="mb-5 flex flex-col items-center gap-3 text-center">
        <div className="grid size-14 -rotate-4 place-items-center rounded-2xl border-[2.5px] border-foreground bg-(--gold) text-(--ink) shadow-[3px_3px_0_var(--foreground)]">
          <Gamepad2 className="size-7" strokeWidth={2.3} aria-hidden="true" />
        </div>
        <div>
          <p className="text-2xl leading-tight font-extrabold tracking-tight capitalize">
            {category.name}
          </p>
          <p className="mt-1 text-xs leading-snug font-semibold text-muted-foreground">
            Pick a difficulty — it sets the quiz length
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <RadioGroup
          value={difficulty ?? ""}
          onValueChange={(value) => onDifficultyChange(value as DifficultyType)}
          className="grid w-full gap-3"
        >
          {difficultyOptions.map((diff) => {
            const selected = difficulty === diff.id
            const { card, tile, Icon } = difficultyTones[diff.id]
            const questions = QUESTION_COUNTS[diff.id]

            return (
              <div
                key={diff.id}
                onClick={() => onDifficultyChange(diff.id)}
                className={cn(
                  "relative flex w-full cursor-pointer items-center gap-3 rounded-2xl border-[2.5px] border-foreground p-3 text-foreground transition-all duration-200 ease-out",
                  card,
                  selected
                    ? "-translate-x-0.5 -translate-y-0.5 shadow-[5px_5px_0_var(--foreground)]"
                    : "shadow-[2px_2px_0_var(--foreground)] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_var(--foreground)]"
                )}
              >
                <RadioGroupItem value={diff.id} id={diff.id} className="sr-only" />

                <div
                  className={cn(
                    "grid size-11 shrink-0 place-items-center rounded-xl border-[2.5px] border-foreground shadow-[2px_2px_0_var(--foreground)]",
                    tile,
                  )}
                >
                  <Icon className="size-5.5" strokeWidth={2.3} aria-hidden="true" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm leading-tight font-extrabold tracking-tight">
                    {diff.value}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug font-semibold text-foreground/75">
                    {questions} questions · {diff.points} pts each
                  </p>
                </div>

                <span
                  aria-hidden="true"
                  className={cn(
                    "grid size-7 shrink-0 place-items-center rounded-[9px] border-2 border-foreground transition-colors",
                    selected ? "rotate-3 bg-foreground text-background" : "bg-card",
                  )}
                >
                  {selected && <Check className="size-4" strokeWidth={3} />}
                </span>
              </div>
            )
          })}
        </RadioGroup>

        <div className="flex items-center justify-center gap-2 rounded-xl border-2 border-foreground bg-(--cream) px-4 py-2 text-xs leading-tight font-extrabold text-(--gold-ink)">
          <ListChecks className="size-4" strokeWidth={2.5} aria-hidden="true" />
          {numberOfQuestion !== null
            ? `You'll answer ${numberOfQuestion} questions`
            : "Pick a difficulty to see the quiz length"}
        </div>

        <Button
          type="submit"
          disabled={!difficulty || isSubmitting}
          className="h-12 w-full justify-between bg-ink px-5 text-base"
        >
          {isSubmitting ? "Starting..." : "Let's Play"} <ArrowRight />
        </Button>
      </form>
    </CardDialogs>
  )
}

export default DifficultyDialogs
