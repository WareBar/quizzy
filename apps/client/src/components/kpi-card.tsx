import Icon, { type IconName } from "./icon"
import { Card } from "./ui/card"

export default function KpiCard({ 
    label, 
    value, 
    helper, 
    icon, 
    tone }: { label: string; value: string; helper: string; icon: IconName; tone: string }) {
  return <Card className={`kpi-card ${tone} border-2 border-b-8 border-ink`}>
            <div className="kpi-icon">
                <Icon name={icon} size={22} />
            </div>
            <span>{label}</span>
            <strong>{value}</strong>
            <small>{helper}</small>
        </Card>
}
