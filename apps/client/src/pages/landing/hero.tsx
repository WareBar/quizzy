import chibi from "../../assets/gif/chibi.gif"
import {Heading} from "../../components/ui/heading"
import Icon from "../../components/icon"
import { Button } from "../../components/ui/button"
import { useNavigate } from "react-router-dom"

const HeroPage = () => {
  const navigate = useNavigate()
  return (
    <div className="">

      <section className="hero">
<div className="mx-auto aspect-square w-full max-w-72 sm:max-w-96 lg:max-w-120">
  <img
    className="h-full w-full object-contain"
    src={chibi}
    alt="chibi-mascot"
  />
</div>

        <div className="hero-copy">
          <Heading level={1}>Big questions.<br /><em>Bright moments.</em></Heading>
          <p>Pick a topic and play at your pace, or bring everyone together for a quiz night worth remembering.</p>
            <div className="hero-actions">
                <Button  className="button"
                onClick={()=>navigate("/dashboard/home")}
                >
                  Start playing<Icon name="arrow" size={18} />
                </Button>
                <Button variant="outline" className="button"
                onClick={()=>navigate("/dashboard/host")}
                >
                  Host a quiz
                </Button>
            </div>
          <div className="trust-row"><span className="avatar-stack"><i>MC</i><i>TB</i><i>NA</i></span><span><strong>12,000+</strong> curious minds playing today</span></div>
        </div>
      </section>
      
      <section className="ticker" aria-label="Popular categories"><span>SCIENCE</span><i>✦</i><span>HISTORY</span><i>✦</i><span>ART</span><i>✦</i><span>MUSIC</span><i>✦</i><span>GEOGRAPHY</span></section>

    </div>
  )
}


export default HeroPage;