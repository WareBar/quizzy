import {
    type CategoryWithCount,
    type DifficultyType,
    type LeaderboardList,
    type PointsActivityResponse,
    type PointsActivityType,
    type UserStatsListResponse,
} from "@quizzy/shared"
import { PageHeading } from "../../components/ui/heading"
import api from "../../utils/api"
import { useQueries, useQuery } from "@tanstack/react-query"
import { useAuth } from "../../context/auth-context"
import ComponentWrapper from "../../components/component-wrapper"
import KpiCard from "../../components/kpi-card"
import CategoryCard from "../../components/category-card"
import PointsActivity from "../../components/charts/points-activity"
import type { IconName } from "../../components/icon"
import { useState } from "react"
import { Button } from "../../components/ui/button"
import { ArrowRight } from "lucide-react"
import DifficultyDialogs from "../../components/difficulty-dialog"
import { useQuiz } from "../../hooks/useQuiz"
import { useNavigate } from "react-router-dom"
import LeaderboardSection from "../../components/leaderboard"



type SelectedCategory = { id: string; name: string }




const DashboardPage = () => {
    const {user} = useAuth()
    const [pointsActivityType, setPointsActivityType] = useState<PointsActivityType>("this_week")

    const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    })


    const fetchUserStats = async () => {
        const result = await api.get("/users/stats")
        return result.data
    }

    const fetchUserPointActivity = async () => {
        const result = await api.get("/analytics/pointsActivity", {
            params: { type: pointsActivityType },
        })
        return result.data as PointsActivityResponse
    }

    const fetchWeeklyLeaderboards = async () => {
        const result = await api.get("/analytics/weeklyLeaderboards", {
            params: {limit:5}
        })
        return result.data as LeaderboardList
    }

    const results = useQueries({
        queries:[
            {
                queryKey:[user],
                queryFn: fetchUserStats,
                enabled: !!user
            },
            {
                queryKey:['points-activity', pointsActivityType],
                queryFn: fetchUserPointActivity,
                enabled: !!user
            },
            {
                queryKey: ['weekly-leaderboards'],
                queryFn: fetchWeeklyLeaderboards,
                enabled: !!user
            }
        ]
    })

    const [stats, pointsActivity, leaderboard] = results;

    return (
        <div
        className="page dashboard-page"
        >
            <PageHeading
            upper={today}
            text="Good morning, Barry"
            subText="Ready to give your brain a little stretch?"
            />



            <div className="grid grid-cols-4 gap-5">

                {/* stats */}
                <div className="col-span-4">
                    <ComponentWrapper
                    data={stats.data}
                    isLoading={stats.isLoading}
                    error={stats.error}
                    >
                        {
                            stats.data && <UserStats data={stats.data}/>
                        }
                    </ComponentWrapper>
                </div>

                <div className="col-span-3">

                    <ComponentWrapper
                    data={pointsActivity.data}
                    isLoading={pointsActivity.isLoading}
                    error={pointsActivity.error}
                    >
                        {
                            pointsActivity.data && 
                            <PointsActivity
                            data={pointsActivity.data}
                            type={pointsActivityType}
                            onTypeChange={setPointsActivityType}
                            />
                        }
                    </ComponentWrapper>


                </div>

                <div className="col-span-1">

                    <ComponentWrapper
                    data={leaderboard.data}
                    isLoading={leaderboard.isLoading}
                    error={leaderboard.error}
                    >
                        {
                            leaderboard.data && 
                            <LeaderboardSection
                            leaderboard={leaderboard.data}
                            label="TOP THIS WEEK"
                            variant="live"
                            />
                        }
                    </ComponentWrapper>

                </div>


                <div className="col-span-4">
                    <CategoryList
                    size={3}
                    />
                </div>


            </div>

            


        </div>
    )
}


const UserStats = ({data}:{data:UserStatsListResponse}) => {
    const icons: IconName[] = ['check', 'chart', 'trophy']
    const tones = ['sage', 'lavender', 'peach']

    return (
        <section
        className="kpi-grid"
        >
            {
                data.map((kpi, index)=>{
                    return <KpiCard
                    key={index}
                    label={kpi.label}
                    value={kpi.value}
                    helper={kpi.subLabel}
                    icon={icons[index]} tone={tones[index]}
                    />
                })
            }
        </section>
    )
}


const CategoryList = ({size}:{size:number}) => {
    const icons: IconName[] = ['brain', 'palette', 'people']
    const tones = ['sage', 'lavender', 'peach']
    const [showDifficulty, setShowDifficulty] = useState<boolean>(false)
    const [selectedCategory, setSelectedCategory] = useState<SelectedCategory | null>(null)
    const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyType | null>(null)
    const navigate = useNavigate()

    const {
        create, isCreating
    } = useQuiz({
        onCreateSuccess:(data) => {
            setShowDifficulty(false)
            setSelectedDifficulty(null)
            navigate(`/dashboard/session/SOLO/${data.session.joinCode}`)
        }
    })

    const fetchCategories = async () => {
        const result = await api.get("/category/", {
            params: {page_size:size}
        })
        return result.data
    }

    const {data, isLoading, error} = useQuery({
        queryKey: [size],
        queryFn: fetchCategories,
        enabled: !!size
    })

    const handleOpenChange = (open: boolean) => {
        setShowDifficulty(open)
        if (!open) {
            setSelectedDifficulty(null)
        }
    }

    const handleStartQuiz = () => {
        if (!selectedCategory || !selectedDifficulty) return

        create({
            mode: "SOLO",
            title: `${selectedCategory.name} Quiz`,
            categoryId: selectedCategory.id,
            source: "MANUAL",
            difficulty: selectedDifficulty,
        })
    }

    return (
            <section
            className=""
            >
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <span className="eyebrow">CHOOSE YOUR ADVENTURE</span>
                        <h2 className="heading">Pick a category</h2>
                    </div>

                    <Button
                    variant={'link'}
                    className="font-bold"
                    >
                        Browse all
                        <ArrowRight/>
                    </Button>
                </div>

                <div className="grid grid-cols-3 gap-3">


                    <ComponentWrapper
                    data={data}
                    isLoading={isLoading}
                    error={error}
                    >
                        {
                            data && 
                            data.results.map((category:CategoryWithCount, index:number)=>{
                                return (
                                    <CategoryCard
                                    key={index}
                                    category={category}
                                    icon={icons[index]}
                                    tone={tones[index]}
                                    onStart={()=>{
                                        setSelectedCategory({name:category.name, id: category.id})
                                        setSelectedDifficulty(null)
                                        setShowDifficulty(true)
                                    }}
                                    />
                                )
                            })
                        }
                    </ComponentWrapper>

                </div>

                {
                    showDifficulty && selectedCategory &&                 
                    <DifficultyDialogs
                    open={showDifficulty}
                    onOpenChange={handleOpenChange}
                    category={selectedCategory}
                    difficulty={selectedDifficulty}
                    onDifficultyChange={setSelectedDifficulty}
                    onSubmit={handleStartQuiz}
                    isSubmitting={isCreating}
                    />
                }

            </section>
    )
}


export default DashboardPage