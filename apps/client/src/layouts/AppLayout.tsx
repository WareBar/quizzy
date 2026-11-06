import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { Home, Gamepad2, History, User } from "lucide-react";
import Navigation from "../components/navigation";
import Footer from "../components/footer";
import { Button } from "../components/ui/button";
import { useAuth } from "../context/auth-context";
import { LogOut } from "lucide-react";



const AppLayout = () => {
    const {user, isLoading, logout} = useAuth()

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


    const handleLogout = () => {
        logout()
        navigate("/")
    }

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
                        <div className="flex items-center gap-2">
                            <p
                            className="text-sm"
                            >{!isLoading && user?.email}</p>

                            <Button
                            variant="ghost"
                            size="icon"
                            className="rounded-full text-foreground hover:bg-muted"
                            onClick={handleLogout}
                            title="Log out"
                            aria-label="Log out"
                            >
                                <LogOut
                                 className="size-5"
                                />
                            </Button>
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
