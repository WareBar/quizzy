import type { QuestionAnswersList } from "@quizzy/shared"
import { Heading } from "../ui/heading"

type SoloResultOverviewProps = {
  quizTitle: string
  data: QuestionAnswersList
}

const rankTiers = [
  { min: 90, grade: "S", label: "Outstanding", color: "var(--gold-ink)", ring: "var(--gold)" },
  { min: 75, grade: "A", label: "Excellent", color: "var(--success)", ring: "var(--success)" },
  { min: 60, grade: "B", label: "Great job", color: "var(--primary-dark)", ring: "var(--primary)" },
  { min: 40, grade: "C", label: "Getting there", color: "var(--bronze-ink)", ring: "var(--bronze)" },
  { min: 0, grade: "D", label: "Keep practicing", color: "var(--error)", ring: "var(--error)" },
]

const getRank = (accuracy: number) =>
  rankTiers.find((tier) => accuracy >= tier.min) ?? rankTiers[rankTiers.length - 1]

const SoloResultOverview = ({ quizTitle, data }: SoloResultOverviewProps) => {
  const totalQuestions = data.length
  const correct = data.filter((question) =>
    question.choices.some((choice) => choice.isCorrect && choice.count > 0),
  ).length
  const wrong = totalQuestions - correct
  const totalPoints = data
    .flatMap((question) => question.choices)
    .flatMap((choice) => choice.answeredBy)
    .reduce((sum, answer) => sum + answer.totalPoints, 0)

  const accuracy = totalQuestions === 0 ? 0 : Math.round((correct / totalQuestions) * 100)
  const rank = getRank(accuracy)

  const stats = [
    { label: "Questions", value: totalQuestions, surface: "bg-(--lavender)", tone: "text-foreground" },
    { label: "Correct", value: correct, surface: "bg-(--sage)", tone: "text-success" },
    { label: "Wrong", value: wrong, surface: "bg-(--peach)", tone: "text-error" },
    { label: "Points", value: totalPoints, surface: "bg-(--cream)", tone: "text-(--gold-ink)" },
  ]

  return (
    <section className="w-full rounded-2xl border-2 border-b-8 border-ink bg-card p-4 sm:p-6 text-card-foreground shadow-(--shadow-soft)">
      <div className="text-center">
        <span className="section-kicker">Solo result</span>
        <Heading level={2} className="text-2xl sm:text-3xl">{quizTitle}</Heading>
        <p className="mt-1 text-sm font-semibold text-muted-foreground">
          You answered {correct} of {totalQuestions} questions correctly.
        </p>
      </div>

      <div className="my-6 flex flex-col items-center">
        <div
          className="grid size-36 place-content-center rounded-full border-10 bg-background text-center"
          style={{
            borderColor: rank.ring,
            color: rank.color,
            boxShadow: `0 0 0 8px color-mix(in srgb, ${rank.ring} 15%, transparent)`,
          }}
        >
          <span className="text-6xl font-black leading-none">{rank.grade}</span>
          <small className="mt-1 text-[10px] font-black uppercase tracking-[0.2em]">Rank</small>
        </div>
        <p className="mt-4 text-base font-extrabold" style={{ color: rank.color }}>
          {rank.label}
        </p>
        <p className="text-xs font-bold text-muted-foreground">{accuracy}% accuracy</p>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className={`rounded-xl border-2 border-b-4 border-ink p-2.5 sm:p-3 text-center ${stat.surface}`}
          >
            <strong className={`block text-xl sm:text-2xl font-black leading-none ${stat.tone}`}>
              {stat.value}
            </strong>
            <span className="mt-1 block text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default SoloResultOverview
