import { Play } from "lucide-react";
import peekingMascot2 from "../../assets/icons/peek2.png"
import { initials } from "../../pages/dashboard/host/session";
import Icon from "../icon";
import { InlineLoader } from "../loading";
import { Button } from "../ui/button";
import { Heading } from "../ui/heading";


type SessionParticipant = {
  id: string;
  nickname: string;
};

const PlayerListSection = ({ participants, start }: { participants: SessionParticipant[], start: ()=>void }) => {
  return (
    <section className="rounded-2xl w-full max-w-md p-7 relative border-2 border-b-8 border-ink">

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

export default PlayerListSection