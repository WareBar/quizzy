import { Clock } from "lucide-react"
import { cn } from "../../lib/utils"

const formatTimer = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const QuestionTimer = ({ timer, className }: { timer: number | null; className?: string }) => (
  <span className={cn('flex items-center gap-1 text-muted-foreground tabular-nums', className)}>
    <Clock size={20} className='inline text-md' />
    {timer === null ? '--:--' : formatTimer(timer)}
  </span>
)

export default QuestionTimer