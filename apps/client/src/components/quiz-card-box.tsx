import type { QuizWithMetaData } from "@quizzy/shared"
import { ArrowRight, Check, PenLine, Podium, Sparkles } from "lucide-react"
import Icon from "./icon"
import { Button } from "./ui/button"
import { cn } from "cn"

const toneBackground = {
    sage: "bg-(--sage)",
    lavender: "bg-(--lavender)",
    peach: "bg-(--peach)",
} as const

export default function QuizCardBox({
    quiz,
    tone = "sage",
    onOpen,
}: {
    quiz: QuizWithMetaData
    tone?: "sage" | "lavender" | "peach"
    onOpen?: (quiz: QuizWithMetaData) => void
}) {
    const isAi = quiz.source === "AI"

    return (
        <div
            className={cn(
                "flex aspect-[4/5] flex-col gap-4 overflow-hidden rounded-3xl border-2 border-b-8 border-ink p-5",
                "transition-transform duration-200 hover:-translate-y-1",
                toneBackground[tone]
            )}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="grid size-12 shrink-0 place-items-center rounded-2xl bg-white/70 dark:bg-muted">
                    <Icon name="brain" size={24} />
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.08em] text-ink dark:bg-muted">
                    {isAi ? <Sparkles size={12} /> : <PenLine size={12} />}
                    {isAi ? "AI" : "Manual"}
                </span>
            </div>

            <div className="flex min-h-0 flex-1 flex-col gap-1.5">
                <span className="text-[10px] font-extrabold uppercase tracking-[0.09em] text-muted-foreground">
                    {quiz.category?.name ?? "Uncategorized"}
                </span>
                <h3 className="heading line-clamp-2 text-xl leading-tight">
                    {quiz.title}
                </h3>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-ink/10 pt-3 text-[12px] text-ink">
                <span className="flex items-center gap-1.5">
                    <Check size={14} aria-hidden="true" />
                    <span><strong className="font-black">{quiz.questionCount}</strong> Questions</span>
                </span>
                <span className="flex items-center gap-1.5">
                    <Podium size={14} aria-hidden="true" />
                    <span><strong className="font-black">{quiz.sessionCount}</strong> Sessions</span>
                </span>
            </div>

            <Button
                className="h-11 w-full justify-between bg-ink px-5 text-[13px] text-primary-foreground"
                onClick={() => onOpen?.(quiz)}
                aria-label={`Open ${quiz.title}`}
            >
                Open quiz <ArrowRight />
            </Button>
        </div>
    )
}
