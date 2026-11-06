import { PageHeading } from "../../components/ui/heading"
const DashboardPage = () => {
    const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    })

    return (
        <div
        className="page dashboard-page"
        >
            <PageHeading
            upper={today}
            text="Good morning, Barry"
            subText="Ready to give your brain a little stretch?"
            />
        </div>
    )
}

export default DashboardPage