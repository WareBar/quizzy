import {Heading} from "../../components/ui/heading"
import Icon from "../../components/icon"
import { Button } from "../../components/ui/button"

export const leaders = [
  ['Maya Chen', '4,920', 'MC'], ['Theo Brooks', '4,680', 'TB'], ['Nora Ali', '4,510', 'NA'],
  ['Jamie Park', '4,290', 'JP'], ['Sam Rivera', '4,080', 'SR'],
]

const LeaderBoardsPage = () => {
    return (
        <section className="leaderboard-section" id="leaderboard">
            <div className="leaderboard-masthead">
                <span className="section-kicker">The weekly standings</span>
                <span className="leaderboard-issue">Vol. 01 · This week</span>
            </div>

            <div className="leaderboard-headline">
                <Heading>Curiosity looks<br />good on you</Heading>
                <div className="leaderboard-lede">
                    <p>Answer, learn, and find your place among this week’s brightest minds.</p>
                    <Button variant="default" className="button button-dark">
                        Join the challenge
                        <Icon name="arrow" size={16} />
                    </Button>
                </div>
            </div>

            <ol className="leaderboard-list">
                {leaders.map((leader, index) => (
                    <li className={`leaderboard-entry rank-${index + 1}`} key={leader[0]}>
                        <span className="leaderboard-index">{String(index + 1).padStart(2, '0')}</span>
                        <span className="avatar">{leader[2]}</span>
                        <strong className="leaderboard-name">
                            {leader[0]}
                            {index === 0 && (
                                <span className="leaderboard-badge">
                                    <Icon name="trophy" size={12} /> Leader
                                </span>
                            )}
                        </strong>
                        <span className="leaderboard-points">
                            {leader[1]}
                            <small>pts</small>
                        </span>
                    </li>
                ))}
            </ol>

            <div className="leaderboard-footer">
                <span className="leaderboard-caption">Ranked by points earned this week. Updated every Monday.</span>
                <div className="board-more">See the full top 10 <Icon name="arrow" size={16} /></div>
            </div>
        </section>
    )
}

export default LeaderBoardsPage
