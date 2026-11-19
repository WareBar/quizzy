import type {
  CategoriesAnsweredRange,
  CategoriesAnsweredResponse,
} from "@quizzy/shared"
import { PieChart } from "lucide-react"
import DonutChart from "./charts/donut-chart"
import SegmentedTabs, {
  type SegmentedTabOption,
} from "./segmented-tabs"

interface CategoriesAnsweredProps {
  data: CategoriesAnsweredResponse
  range: CategoriesAnsweredRange
  onRangeChange: (range: CategoriesAnsweredRange) => void
}

const categoryColors = [
  "#7567b4",
  "#4f8064",
  "#f5b99f",
  "#e3b341",
  "#c8885a",
  "#b7bfcc",
  "#d9d2f1",
  "#f6edcf",
]

const rangeOptions: SegmentedTabOption<CategoriesAnsweredRange>[] = [
  { value: "today", label: "Today" },
  { value: "last7days", label: "Last 7 days" },
  { value: "last30days", label: "Last 30 days" },
]

const CategoriesAnswered = ({
  data,
  range,
  onRangeChange,
}: CategoriesAnsweredProps) => {
  const labels = data.categories.map((category) => category.name)
  const percentages = data.categories.map((category) => category.percentage)
  const colors = data.categories.map(
    (_, index) => categoryColors[index % categoryColors.length],
  )

  return (
    <section className="activity-panel h-full category-chart bg-card rounded-2xl border-2 border-ink border-b-8">
      <div className="panel-head flex-wrap">
        <div>
          <span className="eyebrow">Categories answered</span>
          <h2 className="heading">Your category mix</h2>
        </div>
        <SegmentedTabs
          value={range}
          options={rangeOptions}
          onChange={onRangeChange}
          label="History range"
        />
      </div>

      {data.categories.length === 0 ? (
        <div className="flex min-h-[260px] flex-col items-center justify-center gap-2 text-center">
          <PieChart className="size-9 text-primary" />
          <p className="font-heading text-lg">
            {data.totalQuizzes > 0 ? "No answers recorded" : "No quizzes yet"}
          </p>
          <span className="text-xs text-muted-foreground">
            {data.totalQuizzes > 0
              ? "Your quizzes in this range have no answers yet — play one to see your category mix."
              : "Play a quiz to see the categories you explore."}
          </span>
        </div>
      ) : (
        <div className="donut-wrap">
          <div className="relative h-[180px] w-[180px] shrink-0">
            <DonutChart labels={labels} data={percentages} colors={colors} />
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="text-center">
                <strong className="block font-heading text-[34px] leading-none">
                  {data.totalQuizzes}
                </strong>
                <span className="mt-1 block text-[10px] text-muted-foreground">
                  quizzes
                </span>
              </div>
            </div>
          </div>

          <div className="donut-legend">
            {data.categories.map((category, index) => (
              <span key={category.categoryId}>
                <i style={{ backgroundColor: colors[index] }} />
                {category.name}
                <b>{category.percentage}%</b>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default CategoriesAnswered
