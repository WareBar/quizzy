import type { RoomSnapshot } from "@quizzy/shared"
import QuestionTimer from "./question-timer"
import { Button } from "../ui/button"
import LeaderboardSection from "../leaderboard"
import SessionControlSection from "./session-control-section"





const HostSection = ({
  timer,
  snapshot,
  next,
  end
}:{timer: number | null,snapshot:RoomSnapshot, next: ()=>void, end: ()=>void}) => {
  return(
    <section
    className='grid grid-cols-1 md:grid-cols-4 gap-5'
    >

      {/* question */}
      <div className="md:col-span-3 border rounded-md p-5 bg-card text-card-foreground w-full">

        <div className='mb-5 flex items-center justify-between gap-3'>
          <span className='section-kicker'>Question {snapshot.currentQuestion ? snapshot.currentQuestion.index + 1 : 1} of {snapshot.currentQuestion?.total ?? 0}</span>
          <QuestionTimer timer={timer} />
        </div>

        <p
        className='text-2xl font-bold text-center mb-5'
        >
          {
            snapshot.currentQuestion?.questionText
          }
        </p>

        {/* choices */}
        <div className="grid grid-cols-2 gap-5">
          {
            snapshot.currentQuestion?.choices.map((choice, index)=>{
              return (
                <Button
                key={index}
                variant={'choice'}
                className={'rounded-sm text-lg px-2 py-6'}
                disabled
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-sm border-2 text-sm">
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="flex-1 whitespace-normal">{choice.choiceText}</span>
                </Button>
              )
            })
          }
        </div>

      </div>

      <div className="flex flex-col gap-2 md:col-span-1">

        <SessionControlSection next={next} end={end}/>
        <LeaderboardSection
        label='LIVE STANDINGS'
        leaderboard={snapshot.leaderboard}
        />
      </div>

    </section>
  )
}

export default HostSection