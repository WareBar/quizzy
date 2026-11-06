import {Heading} from "../../components/ui/heading"
import Icon from "../../components/icon"
import { Card } from "../../components/ui/card"
import { Button } from "../../components/ui/button"

export const leaders = [
  ['Maya Chen', '4,920', 'MC'], ['Theo Brooks', '4,680', 'TB'], ['Nora Ali', '4,510', 'NA'],
  ['Jamie Park', '4,290', 'JP'], ['Sam Rivera', '4,080', 'SR'],
]

const LeaderBoardsPage = () => {
    return (
        <section className="leaderboard-section" id="leaderboard">
        <div className="leaderboard-copy">
            <span className="section-kicker">This week</span>
            <Heading>Curiosity looks<br />good on you.</Heading>
            <p>Answer, learn, and find your place among this week’s brightest minds.</p>
            <Button variant="default" className="button button-dark">
                Join the challenge
            </Button>
        </div>
        <Card className="leaderboard-card">
            <div className="board-head">
                <Heading level={3}>Top players</Heading>
                <span>Points</span>
            </div>
            {
                leaders.map((leader, index) => 
                <div className={`leader-row rank-${index + 1}`} key={leader[0]}>
                    <span className="rank">{index + 1}</span>
                    <span className="avatar">{leader[2]}</span>
                    <strong>{leader[0]}</strong>{index < 3 && <Icon name="trophy" size={18} />}<b>{leader[1]}</b></div>
                )
            }
            <div className="board-more">See the full top 10 <Icon name="arrow" size={16} /></div>
        </Card>
        </section>
    )
}

export default LeaderBoardsPage