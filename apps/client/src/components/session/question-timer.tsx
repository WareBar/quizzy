import { Clock } from "lucide-react"

const formatTimer = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const QuestionTimer = ({ timer }: { timer: number | null }) => (
  <span className='flex items-center gap-1 text-muted-foreground tabular-nums'>
    <Clock size={20} className='inline text-md' />
    {timer === null ? '--:--' : formatTimer(timer)}
  </span>
)

export default QuestionTimer