import {Heading} from "../../components/ui/heading"
import Icon from "../../components/icon"
import chibiGroup from "../../assets/gif/chibi-group.gif"

const FeaturesPage = () => {
    return (
    <section className="features-section" id="features">
      <div className="features-intro">
        <span className="section-kicker">Play your way</span>
        <Heading>Little challenges.<br />Lovely big wins.</Heading>
        <p>Every quiz is a small invitation to get curious. Pick a topic, play at your pace, and collect little wins along the way.</p>
        <img className="features-mascot" src={chibiGroup} alt="Quizzy players celebrating together" />
      </div>

      <div className="feature-list">
        <article className="feature-row">
          <span className="feature-index">01</span>
          <div className="feature-body">
            <div className="feature-head">
              <span className="feature-icon sage"><Icon name="brain" size={22} /></span>
              <Heading level={3}>A world of topics</Heading>
            </div>
            <p>From black holes to brush strokes, there’s always something new to discover.</p>
            <span className="sticker">500+ QUIZZES</span>
          </div>
        </article>

        <article className="feature-row">
          <span className="feature-index">02</span>
          <div className="feature-body">
            <div className="feature-head">
              <span className="feature-icon lavender"><Icon name="people" size={22} /></span>
              <Heading level={3}>Better together</Heading>
            </div>
            <p>Share one tiny link and turn any room into quiz night.</p>
            <div className="mini-people"><i>MC</i><i>TB</i><i>NA</i><b>+8</b></div>
          </div>
        </article>

        <article className="feature-row">
          <span className="feature-index">03</span>
          <div className="feature-body">
            <div className="feature-head">
              <span className="feature-icon cream"><Icon name="spark" size={22} /></span>
              <Heading level={3}>Learn as you play</Heading>
            </div>
            <p>Clear explanations make every answer a small aha moment.</p>
            <span className="comic-bubble">“Wait, I actually knew that!”</span>
          </div>
        </article>

        <article className="feature-row">
          <span className="feature-index">04</span>
          <div className="feature-body">
            <div className="feature-head">
              <span className="feature-icon peach"><Icon name="trophy" size={22} /></span>
              <Heading level={3}>Celebrate progress</Heading>
            </div>
            <p>Grow your streak, collect points and climb the weekly board.</p>
            <span className="streak-pill"><Icon name="fire" size={16} /> 12 day streak</span>
          </div>
        </article>
      </div>
    </section>
    )
}


export default FeaturesPage
