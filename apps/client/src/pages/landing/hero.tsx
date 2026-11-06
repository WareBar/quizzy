import Mascot from "../../components/mascot"
import {Heading} from "../../components/ui/heading"
import Icon from "../../components/icon"
import { Button } from "../../components/ui/button"

const HeroPage = () => {
  return (
    <div className="">

      <section className="hero">
        <div className="hero-copy">
          <Heading level={1}>Big questions.<br /><em>Bright moments.</em></Heading>
          <p>Pick a topic and play at your pace, or bring everyone together for a quiz night worth remembering.</p>
            <div className="hero-actions">
                <Button  className="button">
                  Start playing<Icon name="arrow" size={18} />
                </Button>
                <Button variant="outline" className="button">
                  Host a quiz
                </Button>
            </div>
          <div className="trust-row"><span className="avatar-stack"><i>MC</i><i>TB</i><i>NA</i></span><span><strong>12,000+</strong> curious minds playing today</span></div>
        </div>
        <Mascot />
      </section>
      
      <section className="ticker" aria-label="Popular categories"><span>SCIENCE</span><i>✦</i><span>HISTORY</span><i>✦</i><span>ART</span><i>✦</i><span>MUSIC</span><i>✦</i><span>GEOGRAPHY</span></section>

    </div>
  )
}


export default HeroPage;