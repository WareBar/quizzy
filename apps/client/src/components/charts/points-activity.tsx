import type {
  PointsActivityResponse,
  PointsActivityType,
} from "@quizzy/shared"
import LineChart from "./line-chart"
import SegmentedTabs, {
  type SegmentedTabOption,
} from "../segmented-tabs"

interface PointsActivityProps {
  data: PointsActivityResponse
  type: PointsActivityType
  onTypeChange: (type: PointsActivityType) => void
}

const periodOptions: SegmentedTabOption<PointsActivityType>[] = [
  { value: "this_week", label: "This week" },
  { value: "this_month", label: "This month" },
]

const PointsActivity = ({
  data,
  type,
  onTypeChange,
}: PointsActivityProps) => {
  const labels = data.map((item) => item.label)
  const points = data.map((item) => item.points)

  return (
    <section className="activity-panel bg-card rounded-2xl border-2 border-ink border-b-8">
      <div className="panel-head">
        <div>
          <span className="eyebrow">Points activity</span>
          <h2 className="heading">Your earned points</h2>
        </div>
        <SegmentedTabs
          value={type}
          options={periodOptions}
          onChange={onTypeChange}
          label="Points activity period"
        />
      </div>

      <div className="points-activity-chart">
        <LineChart labels={labels} data={points} label="Points" />
      </div>
    </section>
  )
}

export default PointsActivity
