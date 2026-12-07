import { useCallback, useEffect, useRef, useState, type FormEvent } from "react"
import QuestionTimer from "./question-timer"
import { Button } from "../ui/button"
import { cn } from "../../lib/utils"
import { Check, Play } from "lucide-react"
import type { ClientQuestion } from "@quizzy/shared"
import { type AnswerFeedback } from "../../hooks/useSessionSocket"


type PlayerSectionProps = {
  question: ClientQuestion,
  timer: number | null,
  answer: (questionId:string, choiceId:string)=>(void)
  isLive: boolean,
  next: ()=>void,
  answerFeedback?:AnswerFeedback | null
}


const PlayerSection = ({ question, timer, answer, isLive, next, answerFeedback}: PlayerSectionProps) => {
  const currentQuestionIndex = question.index
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>()
  const submittedRef = useRef<string | null>(null)
  const autoSubmittedRef = useRef<string | null>(null)
  
  useEffect(()=>{
    setSelectedChoiceId(null)
    submittedRef.current = null
    autoSubmittedRef.current = null
  },[currentQuestionIndex])

  const answerStatus = answerFeedback?.questionId === question.id ? answerFeedback.status : null

  useEffect(()=>{
    if (answerStatus === 'error') submittedRef.current = null
  },[answerStatus])

  const submitChoice = useCallback((choiceId: string) => {
    if (submittedRef.current === question.id) return false
    if (answerStatus === 'pending' || answerStatus === 'acked') return false
    submittedRef.current = question.id
    answer(question.id, choiceId)
    return true
  }, [answer, answerStatus, question.id])


  const handleSubmit = (e:FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!selectedChoiceId) return
    if (!submitChoice(selectedChoiceId)) return
    if (!isLive) next()
  }

  useEffect(()=>{
    if (timer !== 0 || !selectedChoiceId) return
    if (autoSubmittedRef.current === question.id) return
    autoSubmittedRef.current = question.id
    submitChoice(selectedChoiceId)
  },[timer, selectedChoiceId, submitChoice, question.id])

  return (
    <form
    onSubmit={handleSubmit}
    >
      {answerStatus === 'error' && (
        <p className="text-destructive mt-2">Answer was not recorded. Please retry.</p>
      )}

      <div className="flex flex-wrap justify-between gap-2 font-bold">
        <p
        className='text-primary'
        >QUESTION {question.index + 1} OF {question.total}</p>

        <QuestionTimer timer={timer} />
      </div>

      <p
      className='flex flex-col items-center mb-5'
      >
        <span className='text-2xl sm:text-3xl font-bold font-heading mb-2 text-center break-words'>{question.questionText}</span>
        <span
        className='text-muted-foreground'
        >Choose the answer that feels right.</span>
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5 max-w-full">
        {question.choices.map((choice, index) => {
          const isSelected = selectedChoiceId === choice.id
          return (
            <Button
              key={choice.id}
              variant="choice"
              aria-pressed={isSelected}
              onClick={() => {
                setSelectedChoiceId(choice.id)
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
                'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-current/30 group-hover:border-primary group-hover:bg-primary group-hover:text-primary',
                isSelected &&
                  'border-primary-foreground bg-primary-foreground text-primary',
              )}
              >
                {isSelected ? <Check className="h-4 w-4 stroke-3" /> : String.fromCharCode(65 + index)}
              </span>
              <span className="min-w-0 flex-1 whitespace-normal break-words">{choice.choiceText}</span>
            </Button>
          )
        })}
      </div>

      {
        <Button
        type='submit'
        disabled={!selectedChoiceId || answerStatus === 'pending' || answerStatus === 'acked'}
        className={`px-3 py-6 mt-5`}
        >
          <span>{answerStatus === 'error' ? 'Retry Answer' : isLive ? 'Submit' : 'Next Question'}</span>
          <Play/>
        </Button>
      }

    </form>
  )
}


export default PlayerSection
