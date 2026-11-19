import {Heading} from "../../components/ui/heading"
import Icon from "../../components/icon"
import { Card } from "../../components/ui/card"
import chibiGroup from "../../assets/gif/chibi-group.gif"

const FeaturesPage = () => {
    return (
    <section className="features-section" id="features">
      <div className="section-kicker">Play your way</div>
      <Heading>Little challenges.<br />Lovely big wins.</Heading>
      <div className="feature-grid">
        <Card className="feature-card wide sage">
          <div className="feature-icon">
            <Icon name="brain" size={28} />
          </div>
          <Heading level={3}>A world of topics</Heading>
          <p>From black holes to brush strokes, there’s always something new to discover.</p>
          <span className="sticker">500+ QUIZZES</span>
        </Card>


        
        <Card className="feature-card lavender"><div className="feature-icon"><Icon name="people" size={28} /></div><Heading level={3}>Better together</Heading><p>Share one tiny link and turn any room into quiz night.</p><div className="mini-people"><i>MC</i><i>TB</i><i>NA</i><b>+8</b></div></Card>
        <Card className="feature-card cream"><div className="comic-bubble">“Wait, I actually knew that!”</div><Heading level={3}>Learn as you play</Heading><p>Clear explanations make every answer a small aha moment.</p></Card>
        <Card className="feature-card peach"><div className="feature-icon"><Icon name="trophy" size={28} /></div><Heading level={3}>Celebrate progress</Heading><p>Grow your streak, collect points and climb the weekly board.</p><div className="streak-pill"><Icon name="fire" size={16} /> 12 day streak</div></Card>
        <div className="w-full h-90">
          <img
          className="w-full h-full object-contain"
          src={chibiGroup} alt="chibigroup " />
        </div>
      </div>
    </section>
    )
}


export default FeaturesPage