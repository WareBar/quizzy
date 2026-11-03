import { Outlet, useNavigate, useLocation } from "react-router-dom";
import Navigation from "../components/navigation";
import Footer from "../components/footer";
import { Button } from "../components/ui/button";
import { useAuth } from "../context/auth-context";


const AppLayout = () => {
    const {user, isLoading} = useAuth()

    const landingNavigation = [
            { name: "why quizzy", to: "/" },
            { name: "leadearboards", to: "/" },
        ]

    const dashboardNavigation = [
            { name: "home", to: "/dashboard/home" },
            { name: "host", to: "/dashboard/host" },
            { name: "history", to: "/dashboard/history" },
            { name: "profile", to: "/dashboard/profile" },
        ]


    const navigate = useNavigate()
    const { pathname } = useLocation();

    const page = pathname
    const isDashboard = page === "/dashboard" || page === "/dashboard/"


    return (
        <div className="flex min-h-screen flex-col">

        <Navigation
        brand={
            <div
            className="h-15"
            >
                <p>Quizzy</p>
            </div>
        }
        navigationItems={isDashboard? dashboardNavigation: landingNavigation}
        children={
            <div className="flex gap-2">
                {
                    isDashboard? (
                        <div className="">
                            <p>{!isLoading && user?.email}</p>
                        </div>
                    ):(
                        <div className="flex gap-2 h-10">
                            <Button
                            variant={'ghost'}
                            className='font-bold text-md h-full'
                            onClick={()=>navigate("/login")}
                            >Log in</Button>
                            <Button
                            variant={'default'}
                            className='font-bold text-md h-full'
                            onClick={()=>navigate("/signup")}
                            >Sign up</Button>
                        </div>
                    )
                }
            </div>
        }
        />

        <div className="flex flex-1 flex-col">
            <Outlet/>
        </div>

        {
            !isDashboard && <Footer/>
        }

        </div>
    )
}


export default AppLayout