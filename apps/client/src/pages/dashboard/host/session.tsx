import { useParams } from 'react-router-dom';
import { useAuth } from '../../../context/auth-context';
import { useSessionSocket } from '../../../hooks/useSessionSocket';
import { Heading, PageHeading } from '../../../components/ui/heading';
import PageLoader from '../../../components/loading';
import groupMascot from "../../../assets/icons/group-low.png"

import { QuestionAnswersListSchema, type LeaderboardList, type QuestionAnswersList, type RoomSnapshot } from '@quizzy/shared';

import JoinCodeSection from '../../../components/session/join-code-section';
import PlayerListSection from '../../../components/session/player-list-section';
import PlayerSection from '../../../components/session/player-section';
import LeaderboardSection from '../../../components/leaderboard';
import AnswersReviewSection from '../../../components/session/answers-review-section';
import HostSection from '../../../components/session/host-section';
import SessionControlSection from '../../../components/session/session-control-section';
import { useQuery } from '@tanstack/react-query';
import api from '../../../utils/api';
import ComponentWrapper from '../../../components/component-wrapper';
import SoloResultOverview from '../../../components/session/solo-result-overview';
import Confetti from '../../../components/confetti';



export const initials = (nickname: string) =>
  nickname
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');



const SessionPage = () => {
  const { joinCode, sessionMode } = useParams();
  const { user } = useAuth();
  const { snapshot, connected, timer, start, nextQuestion, end, answer } =
    useSessionSocket(joinCode, sessionMode,user?.username);

  const isHost = user?.id === snapshot?.sessionHostId
  const isLiveSession = sessionMode === 'LIVE'

  if (!joinCode && snapshot?.mode === 'LIVE') {
    return (
      <PageLoader
        label="Join Code Required for LIVE Sessions"
        subLabel="Please provide a valid session join code to continue."
      />
    );
  }

  if (!sessionMode){
    return (
      <PageLoader
        label="Session Mode required"
        subLabel="Please provide a session mode at the url ex. quiz/session/LIVE/joinCode"
      />
    )
  }

  if (!snapshot) {
    return <PageLoader label="Connecting" subLabel={connected ? 'Syncing session...' : 'Opening socket...'} />;
  }
  
  const TOTAL_SECONDS = 60 * 60 + 20; // 3620

  const progress = Math.min(Math.max((timer ?? 0) / TOTAL_SECONDS, 0), 1) * 100;

  return (
    <div className="page dashboard-page">

      {/* ACTIVE */}
      {snapshot.status === 'ACTIVE' && (
        <>
          {/* Countdown bar at the top */}
          <div className="fixed top-0 left-0 z-50 h-1 w-full bg-primary/20">
            <div
              className="h-full bg-primary"
              style={{ width: `${progress}%` }}
            />
          </div>

          {isHost && isLiveSession ? (
            <HostSection
              timer={timer}
              next={nextQuestion}
              end={end}
              snapshot={snapshot}
            />
          ) : (
            snapshot.currentQuestion &&
            <div
            className='flex flex-col gap-5'
            >
            
              <PlayerSection
                question={snapshot.currentQuestion}
                timer={timer}
                answer={answer}
                isLive={isLiveSession}
                next={nextQuestion}
              />
            
              {
                isHost && isLiveSession && 
                  <SessionControlSection
                  next={nextQuestion}
                  end={end}
                  />
              }

            
            </div>
          )}
        </>
      )}

      {/* LOBBY */}
      {snapshot.status === 'LOBBY' && isLiveSession && (
        <>
          <PageHeading
            upper="Lobby · waiting for players"
            text={snapshot.quizTitle}
            subText="Share the code below and wait for everyone to arrive."
            orientation="center"
          />

          {isHost ? (
            <div className="flex flex-col items-center justify-center gap-5 md:flex-row md:items-start">
              <JoinCodeSection joinCode={snapshot.joinCode} />
              <PlayerListSection
                participants={snapshot.participants}
                start={start}
              />
            </div>
          ) : (
            <p className="font-bold text-muted-foreground animate-pulse text-2xl text-center">
              Waiting for the host to start the session...
            </p>
          )}
        </>
      )}

      {/* FINISHED */}
      {snapshot.status === 'FINISHED' && user && (
        <FinishedPage
          userId={user.id}
          sessionId={snapshot.sessionId}
          sessionMode={sessionMode}
          leaderboard={snapshot.leaderboard}
          isHost={isHost}
          snapshot={snapshot}
        />
      )}

    </div>
  );
};




const FinishedPage = ({
  userId, 
  sessionId, 
  sessionMode, 
  leaderboard, 
  isHost,
  snapshot
}:{userId:string, sessionId:string, sessionMode:string, leaderboard:LeaderboardList, isHost:boolean, snapshot:RoomSnapshot}) => {
  
  // fetch the answer reviews
  const fetchAnswersReview = async (sessionId:string): Promise<QuestionAnswersList> => {
    const result = await api.get(`/session/${sessionId}/answers`)
    console.log(result.data)
    return QuestionAnswersListSchema.parse(result.data)
  }

  const {data, isLoading, error} = useQuery({
    queryKey:['session-answers',sessionId],
    queryFn: ()=>fetchAnswersReview(sessionId),
    enabled: !!sessionId
  })

  
  return (
    <section className='flex flex-col gap-2 justify-center items-center'>
      <Confetti/>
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

      {/* show in live session */}
      {
        sessionMode === 'LIVE'? 
          <LeaderboardSection
          leaderboard={leaderboard}
          label='Finished Result'
          variant='result'
          />
          :
          data && <SoloResultOverview
          quizTitle={snapshot.quizTitle}
          data={data}
          />
      }

      {/* show in solo session */}

      <ComponentWrapper
        data={data}
        isLoading={isLoading}
        error={error}
      >
        {data && <AnswersReviewSection userId={userId} isHost={isHost} data={data}/>}
      </ComponentWrapper>

    </section>
  )
}

export default SessionPage
