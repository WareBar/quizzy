import { useParams } from 'react-router-dom';
import { useAuth } from '../../../context/auth-context';
import { useSessionSocket } from '../../../hooks/useSessionSocket';
import { Heading, PageHeading } from '../../../components/ui/heading';
import PageLoader, { InlineLoader } from '../../../components/loading';
import { Button } from '../../../components/ui/button';
import Icon from '../../../components/icon';
import { Label } from '../../../components/ui/label';
import { useEffect, useState } from 'react';
import { Check, Copy, ChevronRight, Square, Crown, Clock, X } from 'lucide-react';
import peekingMascot from "../../../assets/icons/peek.png"
import peekingMascot2 from "../../../assets/icons/peek2.png"
import groupMascot from "../../../assets/icons/group-low.png"
import { Play } from 'lucide-react';
import { QuestionAnswersListSchema, type RoomSnapshot } from '@quizzy/shared';
import type { ClientQuestion, LeaderboardEntry, LeaderboardList, QuestionAnswers, QuestionAnswersList } from '@quizzy/shared';
import ComponentWrapper from '../../../components/component-wrapper';
import { cn } from '../../../lib/utils';
import api from '../../../utils/api';
import { useQuery } from '@tanstack/react-query';

type SessionParticipant = {
  id: string;
  nickname: string;
};

type SessionControlPageProps = {
  next: ()=>void
  end: ()=>void
}

type PlayerSectionProps = {
  question: ClientQuestion,
  timer: number | null,
  answer: (questionId:string, choiceId:string)=>(void)
}

const initials = (nickname: string) =>
  nickname
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');


const podiumColor = ['var(--success)', 'var(--gold)', 'var(--sage)']

const formatTimer = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

const QuestionTimer = ({ timer }: { timer: number | null }) => (
  <span className='flex items-center gap-1 text-muted-foreground tabular-nums'>
    <Clock size={20} className='inline text-md' />
    {timer === null ? '--:--' : formatTimer(timer)}
  </span>
)



const SessionPage = () => {
  const { joinCode } = useParams();
  const { user } = useAuth();
  const { snapshot, connected, timer, start, nextQuestion, end, answer } =
    useSessionSocket(joinCode, user?.username);

  const isHost = user?.id === snapshot?.sessionHostId

  if (!joinCode) {
    return (
      <PageLoader
        label="Join Code Required"
        subLabel="Please provide a valid session join code to continue."
      />
    );
  }

  if (!snapshot) {
    return <PageLoader label="Connecting" subLabel={connected ? 'Syncing session...' : 'Opening socket...'} />;
  }
  const TOTAL_SECONDS = 60 * 60 + 20; // 3620

  const progress = Math.min(Math.max((timer ?? 0) / TOTAL_SECONDS, 0), 1) * 100;
  return (
    <div className="page dashboard-page">
      {/* a countdown at the top,  */}
      {
        snapshot.status === 'ACTIVE' && (
          <div className="fixed top-0 left-0 z-50 h-1 w-full bg-primary/20">
            <div
              className="h-full bg-primary"
              style={{ width: `${progress}%` }}
            />
          </div>
        )
      }


      {
        snapshot.status === "LOBBY" && (
          <PageHeading
            upper={"Lobby · waiting for players"}
            text={snapshot.quizTitle}
            subText={`Share the code below and wait for everyone to arrive.`}
            orientation="center"
          />
        )
      }


      {
        snapshot.status === "ACTIVE" && 
        isHost && <HostSection 
        timer={timer}
        next={nextQuestion}
        end={end}
        snapshot={snapshot}/>
      }

      {
        snapshot.status === "ACTIVE" && !isHost && snapshot.currentQuestion && <PlayerSection question={snapshot.currentQuestion} timer={timer} answer={answer}/>
      }

      {
        snapshot.status === 'LOBBY' && (
          <div className="">

            {
              !isHost && (
                <p
                className='font-bold text-muted-foreground animate-pulse text-2xl text-center'
                >Waiting for the host to start the session...</p>

              )
            }

            {
              isHost && <div className="flex flex-col items-center justify-center gap-5 md:flex-row md:items-start">
                <JoinCodeSection joinCode={snapshot.joinCode}/>
                <PlayerListSection participants={snapshot.participants} start={start} />
              </div>
            }


          </div>
        )
      }

      {
        snapshot.status === 'FINISHED' && user && <FinishedPage userId={user.id} sessionId={snapshot.sessionId} leaderboard={snapshot.leaderboard} isHost={isHost}/>
      }

    </div>
  );
};


const SessionControlPage = ({next, end}:SessionControlPageProps) => {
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

const PlayerListSection = ({ participants, start }: { participants: SessionParticipant[], start: ()=>void }) => {
  return (
    <section className="panel w-full max-w-md p-7 relative">

      {/*mascot peeking at the side  */}
      <div className="
      absolute top-2 -right-31
      h-40 w-40
      ">
        <img
        className='w-full h-full object-contain'
        src={peekingMascot2} alt="mascot" />
      </div>


      <div className="panel-head mb-3">
        <div>
          <span className="section-kicker">In the lobby</span>
          <Heading level={3}>Players</Heading>
        </div>
        <span className="rounded-full bg-(--lavender) px-3 py-1 text-xs font-extrabold text-(--primary-dark)">
          {participants.length} joined
        </span>
      </div>

      {participants.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-7 text-center">
          <span className="avatar bg-(--lavender) text-(--primary-dark)">
            <Icon name="people" size={18} />
          </span>
          <p className="max-w-60 text-sm font-semibold text-muted-foreground">
            No players yet. Share the join code to invite everyone in.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col">
          {participants.map((participant) => (
            <li
              key={participant.id}
              className="flex min-h-12.75 items-center gap-3 border-b border-(--soft-line) last:border-b-0"
            >
              <span className="avatar">{initials(participant.nickname)}</span>
              <span className="truncate text-sm font-extrabold text-foreground">
                {participant.nickname}
              </span>
            </li>
          ))}
        </ul>
      )}

      <InlineLoader
        label="Waiting for more players to arrive"
        className="mt-4"
      />



      <div className="flex items-center gap-10 mt-5">
        <p 
        className='text-sm'
        >
         {participants.length} players are ready. Start whenever you like.
        </p>
        <Button
        className={'px-3 py-5 rounded-md'}
        onClick={start}
        disabled={participants.length === 0}
        >
          <Play/>
          Start Quiz
        </Button>
      </div>
    </section>
  );
};

const JoinCodeSection = ({ joinCode }: { joinCode: string }) => {
  const [copied, setCopied] = useState(false);
  const path = `${window.location.origin}/join?code=${joinCode}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(path);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
    }
  };

  return (
    <section className="panel w-full max-w-md p-7 relative">

      {/*mascot peeking at the side  */}
      <div className="
      absolute top-2 -left-37
      h-40 w-40 rotate-y-180
      ">
        <img
        className='w-full h-full object-contain'
        src={peekingMascot} alt="mascot" />
      </div>


      <div className="panel-head mb-5">
        <div>
          <span className="section-kicker">Invite players</span>
          <Heading level={3}>Join the game</Heading>
        </div>
        <span className="rounded-full bg-(--sage) px-3 py-1 text-xs font-extrabold uppercase tracking-[0.08em] text-(--success)">
          Link · Code
        </span>
      </div>

      <div className="space-y-4">
        <div className="space-y-1.5">
          <Label
            htmlFor="invite-link"
            className="pl-1 text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground"
          >
            Invite link
          </Label>
          <div className="flex items-center gap-2 rounded-md border border-(--line) bg-muted/40 p-1 pl-4">
            <input
              id="invite-link"
              readOnly
              value={path}
              onFocus={(e) => e.currentTarget.select()}
              className="min-w-0 flex-1 truncate bg-transparent text-sm font-semibold text-muted-foreground outline-none"
            />
            <Button
              type="button"
              size="sm"
              onClick={handleCopy}
              className={copied ? 'bg-(--success) hover:bg-(--success)' : ''}
              aria-live="polite"
            >
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
              {copied ? 'Copied!' : 'Copy'}
            </Button>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="pl-1 text-xs font-extrabold uppercase tracking-[0.08em] text-muted-foreground">
            Join code
          </Label>
          <p
            className="heading rounded-2xl bg-(--lavender) py-5 text-center text-4xl tracking-[0.18em] text-(--primary-dark)"
            aria-label={`Join code ${joinCode.split('').join(' ')}`}
          >
            {joinCode}
          </p>
        </div>
      </div>
    </section>
  );
};


// contains the player's answer overview and the leaderboard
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

        <SessionControlPage next={next} end={end}/>
        <LeaderboardSection
        label='LIVE STANDINGS'
        leaderboard={snapshot.leaderboard}
        />
      </div>

    </section>
  )
}

const PlayerSection = ({ question, timer, answer }: PlayerSectionProps) => {
  const currentQuestionIndex = question.index
  const [answered, setAnswered] = useState<boolean>(false)
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>()

  // resets the state when the question is changed
  useEffect(()=>{
    setAnswered(false)
    setSelectedChoiceId(null)
  },[currentQuestionIndex])

  return (
    <div>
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
          const isDimmed = answered && !isSelected

          return (
            <Button
              key={choice.id}
              variant="choice"
              aria-pressed={isSelected}
              disabled={answered}
              onClick={() => {
                answer(question.id, choice.id)
                setAnswered(true)
                setSelectedChoiceId(choice.id)
              }}
              className={cn(
                'group border-b-5',
                // selected: filled, pressed in, stays fully opaque despite disabled
                isSelected &&
                  'translate-y-1 border-primary bg-primary text-primary-foreground shadow-none disabled:opacity-100 ring-4 ring-primary/25',
                // everything else fades back once an answer is locked in
                isDimmed && 'opacity-50 saturate-50'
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
    </div>
  )
}

const LeaderboardSection = ({leaderboard, label, variant = "live"}:{leaderboard:LeaderboardList, label:string, variant?: "live"|"result"}) => {

  const MIN_H = 50   // px
  const MAX_H = 150  // px

  const sortedList = leaderboard.sort(
    (a, b) => b.totalPoints - a.totalPoints
  )

  // top three
  const topThree = sortedList.slice(0,3)
  const withoutThree = sortedList.slice(3)


  // that that will be shown in the list
  const playerSortedList = variant === "live"? sortedList : withoutThree 

  const podiumOrder = [1, 0, 2]
    .map((i) => topThree[i])
    .filter((p): p is LeaderboardEntry => Boolean(p))



  // for calculating/regulating the podium height
  const maxPoints = Math.max(...topThree.map((p) => p.totalPoints), 1)
  const barHeight = (points: number) =>
    MIN_H + (points / maxPoints) * (MAX_H - MIN_H)


  return (
    <section
    className='border p-5 rounded-md bg-card text-card-foreground w-full'
    >

      <div className="mb-5">
        <span
        className='section-kicker'
        >
          {label}
        </span>
        <Heading level={3}>Leaderboard</Heading>
      </div>

      {/* players on board */}
      {leaderboard.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-7 text-center">
          <span className="avatar bg-(--lavender) text-(--primary-dark)">
            <Icon name="people" size={18} />
          </span>
          <p className="max-w-60 text-sm font-semibold text-muted-foreground">
            No players yet. Share the join code to invite everyone in.
          </p>
        </div>
      ) : (

        <>
        {/* only show the podium when variant is result */}
        {
          variant === 'result' && 
          <div className="flex flex-row items-end gap-2">

            {
              podiumOrder.map((player, index)=>{
                const rank = topThree.indexOf(player) // 0 = 1st, 1 = 2nd, 2 = 3rd
                return (
                  <div className="w-full mb-4">

                      {/* avatar */}
                      <div className="">
                        <div className="flex flex-col items-center gap-2">
                          <div className="flex  flex-col items-center relative">
                            <Crown
                            className='-rotate-z-40 absolute -left-3 -top-3 text-amber-400'
                            />
                            <div className="avatar border-2 border-amber-400 p-2">
                              {initials(player.nickname)}
                            </div>
                          </div>
                          <span className="truncate text-sm font-extrabold text-foreground">
                            {player.nickname}
                          </span>
                        </div>
                        <p
                        className='text-center text-sm text-muted-foreground'
                        >{player.totalPoints} pts</p>
                      </div>

                      {/* podium */}
                      <div 
                      className={`rounded-t-md w-full text-center p-2`}
                      style={{height:barHeight(player.totalPoints), background: podiumColor[index]}}
                      >
                        <span
                        className='text-3xl font-bold'
                        >{rank + 1}</span>
                      </div>


                  </div>
                )
              })
            }
          </div>
        }


        
        <ul className="flex flex-col gap-2">
          {playerSortedList.map((player: LeaderboardEntry, index) => {
            const order = variant === 'live'? index + 1 : index + 3
            return (
              <li
              key={player.participantId}
              className='flex justify-between items-center'
              >

                <div className="flex items-center gap-2">

                  <p
                  className='font-semibold text-muted-foreground text-sm'
                  >{order}</p>

                  <div className="flex items-center gap-2">
                    <span className="avatar">{initials(player.nickname)}</span>
                    <span className="truncate text-sm font-extrabold text-foreground">
                      {player.nickname}
                    </span>
                  </div>

                </div>
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold tabular-nums">
                  {player.totalPoints}
                </span>
              </li>
            )
          })}
        </ul>
        </>
      )}

    </section>
  )
}


const AnswersReviewSection = ({sessionId, userId, isHost}:{sessionId:string, userId:string, isHost:boolean}) => {

  // fetch the answer reviews
  const fetchAnswersReview = async (sessionId:string): Promise<QuestionAnswersList> => {
    const result = await api.get(`/session/${sessionId}/answers`)
    return QuestionAnswersListSchema.parse(result.data)
  }


  const {data, isLoading, error} = useQuery({
    queryKey:[sessionId],
    queryFn: ()=>fetchAnswersReview(sessionId),
    enabled: !!sessionId
  })


  return (
    <section
    className='w-full flex flex-col gap-5'
    >
      <ComponentWrapper
      data={data}
      isLoading={isLoading}
      error={error}
      >

        {
          data && data.map((question: QuestionAnswers, index: number)=>{
            const answeredCount = new Set(
              question.choices.flatMap((choice)=> choice.answeredBy.map((u)=> u.userId))
            ).size
            return (
              <div className="border p-5 rounded-md bg-card text-card-foreground w-full">

                  {/* top */}
                  <div className="flex items-center justify-between text-sm">
                    <p
                    className='font-semibold text-primary font-heading'
                    >QUESTION {index+1}</p>


                    {isHost && <p>{answeredCount} answered</p>}
                  </div>


                  <div className="">
                    <p
                    className='font-bold text-[20px] text-center py-3'
                    >{question.questionText}</p>

                    {/* choices */}
                    <div className="grid grid-cols-2 gap-5">
                      {
                        question.choices.map((choice, index)=>{
                          const isMyAnswer = choice.answeredBy.some((u)=> u.userId === userId)
                          return (
                            <div
                            key={index}
                            className={cn(
                              "flex items-center gap-3 rounded-lg border p-2 text-muted-foreground",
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

                            <p>{choice.choiceText}</p>

                            {choice.isCorrect && (
                              <p className="ml-auto pr-2 shrink-0 text-sm font-semibold text-success">
                                Correct
                              </p>
                            )}

                            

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

      </ComponentWrapper>
    </section>
  )
}


const FinishedPage = ({userId, sessionId, leaderboard, isHost}:{userId:string, sessionId:string, leaderboard:LeaderboardList, isHost:boolean}) => {
  return (
    <section className='flex flex-col gap-2 justify-center items-center'>
      
      <div className="">
        <div className="h-50 w-100">
          <img 
          className='w-full h-full object-contain'
          src={groupMascot} alt="group-mascot" />
        </div>

        <Heading
        className='text-5xl'
        >Session is Finished</Heading>
      </div>


      <LeaderboardSection
      leaderboard={leaderboard}
      label='Finished Result'
      variant='result'
      />

      <AnswersReviewSection sessionId={sessionId} userId={userId} isHost={isHost}/>
    
    </section>
  )
}


export default SessionPage
