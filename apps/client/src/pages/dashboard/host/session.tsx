import { useParams } from "react-router-dom";
import { PageHeading } from "../../../components/ui/heading";
import PageLoader from "../../../components/loading";



const SessionPage = () => {

    const {joinCode} = useParams()

    // fetch the session details
    // join the session through websocket

    return(
        <div className="page dashboard-page">

            {
                joinCode? (

                    <PageHeading
                    upper="YOUR JOURNEY"
                    text="A trail of bright ideas."
                    subText="Every answer tells a little story about what you’re learning."
                    orientation="center"
                    />
                ):(
                    <PageLoader
                    label="Join Code Required"
                    subLabel="Please provide a valid session join code to continue."
                    />
                )
            }

        </div>
    )}


export default SessionPage


