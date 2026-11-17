import { ChevronRight, Square } from "lucide-react"
import { Button } from "../ui/button"

type SessionControlPageProps = {
  next: ()=>void
  end: ()=>void
}

const SessionControlSection = ({next, end}:SessionControlPageProps) => {
  return (
    <section className='flex flex-col lg:flex-row gap-2'>
      <Button
      onClick={next}
      className={'rounded-md px-3 py-6 hover:scale-90 flex-1'}
      >Next Question <ChevronRight/></Button>
      <Button
      onClick={end}
      variant={'destructive'}
      className={'rounded-md px-3 py-6 hover:scale-90 flex-1'}
      >
        <Square/>
        End Session</Button>
    </section>
  )
}

export default SessionControlSection
