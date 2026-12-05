import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Home, Gamepad2, History, User } from "lucide-react";
import Navigation from "../components/navigation";
import Footer from "../components/footer";
import { Button } from "../components/ui/button";
import UserMenu from "../components/user-menu";
import { useAuth } from "../context/auth-context";



const AppLayout = () => {
    const {isAuthenticated} = useAuth()
    const landingNavigation = [
            { name: "why quizzy", to: "/" },
            { name: "leadearboards", to: "/" },
        ]

    const dashboardNavigation = [
            { name: "home", to: "/dashboard/home", icon:Home},
            { name: "host", to: "/dashboard/host", icon:Gamepad2 },
            { name: "history", to: "/dashboard/history", icon:History },
            { name: "profile", to: "/dashboard/profile", icon:User },
        ]


    const navigate = useNavigate()
    const { pathname } = useLocation();

    const page = pathname
    const isDashboard = page === "/dashboard" || page.startsWith("/dashboard/")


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
                    isAuthenticated? (
                        <UserMenu />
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
