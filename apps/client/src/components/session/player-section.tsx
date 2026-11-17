import { useEffect, useState, type FormEvent } from "react"
import QuestionTimer from "./question-timer"
import { Button } from "../ui/button"
import { cn } from "../../lib/utils"
import { Check, Play } from "lucide-react"
import type { ClientQuestion } from "@quizzy/shared"

type PlayerSectionProps = {
  question: ClientQuestion,
  timer: number | null,
  answer: (questionId:string, choiceId:string)=>(void)
  isLive: boolean,
  next: ()=>void
}


const PlayerSection = ({ question, timer, answer, isLive, next }: PlayerSectionProps) => {
  const currentQuestionIndex = question.index
  const [answered, setAnswered] = useState<boolean>(false)
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>()

  // resets the state when the question is changed
  useEffect(()=>{
    setAnswered(false)
    setSelectedChoiceId(null)
  },[currentQuestionIndex])

  // handleSubmit for SOLO use case
  // it records the answer and call next function(onlly if SOLO, if LIVE, then wait for timer or host to next the question)
  const handleSubmit = async (e:FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedChoiceId) return;
    answer(question.id, selectedChoiceId)
    //only call next if SOLO mode otherwise yea
    if (!isLive) next()
  }

  // when timer hits zero, submit the active selectedChoiceId
  useEffect(()=>{
    if (timer === null) return;
    if (timer !== 0) return;
    if (!selectedChoiceId) return
    if (answered) {
      answer(question.id, selectedChoiceId)
    }
      

  },[timer, selectedChoiceId])

  return (
    <form
    onSubmit={handleSubmit}
    >
      <div className="flex justify-between font-bold">
        <p
        className='text-primary'
        >QUESTION {question.index + 1} OF {question.total}</p>

        <QuestionTimer timer={timer} />
      </div>

      <p 
      className='flex flex-col items-center mb-5'
      >
        <span className='text-3xl font-bold font-heading mb-2'>{question.questionText}</span>
        <span
        className='text-muted-foreground'
        >Choose the answer that feels right.</span>
      </p>

      <div className="grid grid-cols-2 gap-5 min-w-2xl max-w-full">
        {question.choices.map((choice, index) => {
          const isSelected = selectedChoiceId === choice.id
          return (
            <Button
              key={choice.id}
              variant="choice"
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedChoiceId(choice.id)
                setAnswered(true)
              }}
              className={cn(
                'group border-b-5',
                // selected: filled, pressed in, stays fully opaque despite disabled
                isSelected &&
                  'translate-y-1 border-primary bg-primary text-primary-foreground shadow-none disabled:opacity-100 ring-4 ring-primary/25',
              )}
            >
              <span
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border-2 text-sm font-bold transition-colors',
                  isSelected
                    ? 'border-primary-foreground bg-primary-foreground text-primary'
                    : 'border-current/30 group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground'
                )}
              >
                {isSelected ? (
                  <Check className="h-4 w-4 stroke-3" />
                ) : (
                  String.fromCharCode(65 + index)
                )}
              </span>
              <span className="flex-1 whitespace-normal">{choice.choiceText}</span>
            </Button>
          )
        })}
      </div>
      
      {
        <Button
        type='submit'
        disabled={!selectedChoiceId}
        className={`px-3 py-6 mt-5`}
        >
          <span>{isLive? "Submit":"Next Question"}</span>
          <Play/>
        </Button>
      }
      
    </form>
  )
}


export default PlayerSection