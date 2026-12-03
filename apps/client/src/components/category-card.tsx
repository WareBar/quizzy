import type { CategoryWithCount } from "@quizzy/shared"
import { Play } from "lucide-react"
import Icon, { type IconName } from "./icon"
import { Button } from "./ui/button"

export default function CategoryCard({
    category,
    icon,
    tone,
    onStart }: {
    category: CategoryWithCount
    icon: IconName
    tone: string
    onStart?: () => void }) {
    return (
        <div className={`category-card ${tone} col-span-1 flex flex-col gap-5 border-8 border-ink border-t-2 border-l-2`}>
            <div className="grid size-13 place-items-center rounded-[17px] bg-white/70 dark:bg-muted">
                <Icon name={icon} size={28} />
            </div>

            <div className="flex flex-1 flex-col gap-1.5">
                <span className="text-[11px] font-extrabold uppercase tracking-wide text-muted-foreground">
                    {category.questionCount} questions
                </span>
                <h3 className="font-heading text-2xl capitalize leading-tight">
                    {category.name}
                </h3>
                <span className="line-clamp-2 min-h-[2lh] text-[13px] leading-relaxed text-muted-foreground">
                {category.description}
                </span>
            </div>

            <Button
            className="h-11 w-full justify-between bg-ink px-5"
            onClick={onStart}
            >
                Start quiz <Play />
            </Button>
        </div>
    )
}
