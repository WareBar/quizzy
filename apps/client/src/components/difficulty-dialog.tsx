import CardDialogs from "./card-dialog"
import { difficultyOptions, QUESTION_COUNTS, type DifficultyType } from "@quizzy/shared"
import type { FormEvent } from "react"
import { RadioGroup, RadioGroupItem } from "./ui/radio-group"
import { Label } from "./ui/label"
import { Button } from "./ui/button"
import { ArrowRight } from "lucide-react"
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
      <p className="text-center text-2xl font-semibold capitalize mb-6">{category.name}</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <RadioGroup
          value={difficulty ?? ""}
          onValueChange={(value) => onDifficultyChange(value as DifficultyType)}
          className="w-full"
        >
          {difficultyOptions.map((diff) => {
            const selected = difficulty === diff.id

            return (
              <div
                key={diff.id}
                onClick={() => onDifficultyChange(diff.id)}
                className={cn(
                  "flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border-2 border-border p-4 transition-colors hover:border-primary",
                  selected && "border-primary bg-primary/5"
                )}
              >
                <div className="flex items-center gap-3">
                  <RadioGroupItem value={diff.id} id={diff.id} />
                  <Label htmlFor={diff.id} className="cursor-pointer">{diff.value}</Label>
                </div>

                <p>{diff.points} pts</p>
              </div>
            )
          })}
        </RadioGroup>

        {numberOfQuestion !== null && (
          <p className="text-center text-sm font-medium text-muted-foreground">
            {numberOfQuestion} questions
          </p>
        )}

        <Button
          type="submit"
          disabled={!difficulty || isSubmitting}
          className="h-11 w-full justify-between bg-ink px-5"
        >
          {isSubmitting ? "Starting..." : "Let's Play"} <ArrowRight />
        </Button>
      </form>
    </CardDialogs>
  )
}

export default DifficultyDialogs