import { type QuestionAnswers, type QuestionAnswersList } from "@quizzy/shared"
import { cn } from "../../lib/utils"





const AnswersReviewSection = ({userId, isHost, data}:{ userId:string, isHost:boolean, data: QuestionAnswersList}) => {

  return (
    <section
    className='w-full flex flex-col gap-5'
    >
        {
          data && data.map((question: QuestionAnswers, index: number)=>{
          const answeredCount = new Set(
            question.choices.flatMap((choice) => choice.answeredBy.map((u) => u.userId))
          ).size
          const noOneAnswered = answeredCount === 0


            return (
              <div
              key={question.id}
              className={
                cn(
                  "p-5 rounded-md bg-card text-card-foreground w-full border-2 border-b-8 ",
                  answeredCount > 0? "border-success":"border-error"
                )
              }
              >

                  {/* top */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                    <p
                    className='font-semibold text-primary font-heading'
                    >QUESTION {index+1}</p>
                    
                    {noOneAnswered ? (
                      isHost ? (
                        <p>No One Answered this</p>
                      ) : (
                        <p>You didn't answer this question</p>
                      )
                    ) : (
                      isHost ? <p>{answeredCount} answered</p> : null
                    )}
                  </div>

                  <div className="">
                    <p
                    className='font-bold text-lg sm:text-[20px] text-center py-3 break-words'
                    >{question.questionText}</p>

                    {/* choices */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-5">
                      {
                        question.choices.map((choice, index)=>{
                          const isMyAnswer = choice.answeredBy.some((u)=> u.userId === userId)
                          
                          return (
                            <div
                            key={index}
                            className={cn(
                              "flex items-center gap-3 rounded-lg border p-2 text-muted-foreground min-w-0",
                              choice.isCorrect &&
                                "border-success bg-success/15 text-success",

                              isMyAnswer && !choice.isCorrect &&
                                "border-error bg-error/15 text-error",

                              isMyAnswer && choice.isCorrect &&
                                "ring-4 ring-success/25"
                            )}
                            >                            
                            <span
                              className={cn(
                                "flex size-8 shrink-0 items-center justify-center rounded-md border text-sm font-medium",
                                choice.isCorrect && "border-success/60",
                                isMyAnswer && !choice.isCorrect && "border-error/60"
                              )}
                            >
                              {String.fromCharCode(65 + index)}
                            </span>

                            <p className="min-w-0 break-words">{choice.choiceText}</p>


                            <p
                            className='ml-auto pr-2 shrink-0 text-sm font-semibold'
                            >
                                {
                                  choice.isCorrect? 'Correct': isMyAnswer? "Wrong":""
                                }
                            </p>

                            

                            </div>
                          )
                        })
                      }
                    </div>
                    <p
                    className='mt-2'
                    >
                      <span
                      className='block font-semibold'
                      >Explanation</span>
                      <span
                      className='text-muted-foreground'
                      >
                        {question.explanation}
                      </span>
                    </p>

                  </div>


              </div>
            )
          })
        }
    </section>
  )
}


export default AnswersReviewSection