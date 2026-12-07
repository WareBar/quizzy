import type { LeaderboardEntry, LeaderboardList } from "@quizzy/shared"
import { Heading } from "./ui/heading"
import Icon from "./icon"
import { Crown } from "lucide-react"
import { initials } from "../utils/initials"
import { podiumColor } from "../lib/colors"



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
    className='border-2 border-b-8 border-ink p-5 rounded-2xl bg-card text-card-foreground w-full h-full'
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
          <div className="flex flex-row items-end gap-1 sm:gap-2">

            {
              podiumOrder.map((player, index)=>{
                const rank = topThree.indexOf(player) // 0 = 1st, 1 = 2nd, 2 = 3rd
                return (
                  <div key={player.participantId} className="w-full mb-4 min-w-0">

                      {/* avatar */}
                      <div className="">
                        <div className="flex flex-col items-center gap-2 min-w-0">
                          <div className="flex  flex-col items-center relative">
                            <Crown
                            className='-rotate-z-40 absolute -left-3 -top-3 text-amber-400'
                            />
                            <div className="avatar border-2 border-amber-400 p-2">
                              {initials(player.nickname)}
                            </div>
                          </div>
                          <span className="truncate min-w-0 text-sm font-extrabold text-foreground">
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
                        className='text-2xl sm:text-3xl font-bold'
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
              className='flex justify-between items-center gap-2'
              >

                <div className="flex items-center gap-2 min-w-0">

                  <p
                  className='font-semibold text-muted-foreground text-sm'
                  >{order}</p>

                <div className="flex items-center gap-2 min-w-0">
                    <span className="avatar">{initials(player.nickname)}</span>
                    <span className="truncate min-w-0 text-sm font-extrabold text-foreground">
                      {player.nickname}
                    </span>
                  </div>

                </div>
                <span className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-full border text-xs sm:text-sm font-bold tabular-nums">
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



export default LeaderboardSection