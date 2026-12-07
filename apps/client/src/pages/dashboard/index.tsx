import {
    type CategoryWithCount,
    type DifficultyType,
    type LeaderboardList,
    type PointsActivityResponse,
    type PointsActivityType,
    type QuizListWithMetaData,
    type QuizWithMetaData,
    type UserStatsListResponse,
} from "@quizzy/shared"
import { PageHeading } from "../../components/ui/heading"
import api from "../../utils/api"
import { useQueries, useQuery } from "@tanstack/react-query"
import { useAuth } from "../../context/auth-context"
import ComponentWrapper from "../../components/component-wrapper"
import KpiCard from "../../components/kpi-card"
import CategoryCard from "../../components/category-card"
import QuizCard from "../../components/quiz-card"
import PointsActivity from "../../components/charts/points-activity"
import type { IconName } from "../../components/icon"
import { useEffect, useState } from "react"
import { Button } from "../../components/ui/button"
import { ArrowRight } from "lucide-react"
import DifficultyDialogs from "../../components/difficulty-dialog"
import { useQuiz } from "../../hooks/useQuiz"
import { useNavigate } from "react-router-dom"
import LeaderboardSection from "../../components/leaderboard"
import NoResult from "../../components/no-result"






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

    const fetchCreatedQuizzes = async () => {
        const result = await api.get(`/quiz`,{
            params: {
                hostId:user?.id,
                page_size:4
            }
        })
        return result.data as QuizListWithMetaData
    }    
    const results = useQueries({
        queries:[
            {
                queryKey:[user?.id],
                queryFn: fetchUserStats,
                enabled: !!user
            },
            {
                queryKey:['points-activity', pointsActivityType, user?.id],
                queryFn: fetchUserPointActivity,
                enabled: !!user
            },
            {
                queryKey: ['weekly-leaderboards'],
                queryFn: fetchWeeklyLeaderboards,
                enabled: !!user
            },
            {
                queryKey: ['hosted-quizzes', user?.id],
                queryFn: fetchCreatedQuizzes,
                enabled: !!user

            }
        ]
    })

    const [stats, pointsActivity, leaderboard, createdQuizzes] = results;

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

                <div className="md:col-span-3 col-span-4">

                    <ComponentWrapper
                    data={pointsActivity.data}
                    isLoading={pointsActivity.isLoading}
                    error={pointsActivity.error}
                    noResultComponent={
                        <NoResult
                        icon="chart"
                        title="No activity yet"
                        description="Finish a quiz and your points will show up here."
                        />
                    }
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

                <div className="md:col-span-1 col-span-4">

                    <ComponentWrapper
                    data={leaderboard.data}
                    isLoading={leaderboard.isLoading}
                    error={leaderboard.error}
                    noResultComponent={
                        <NoResult
                        icon="trophy"
                        title="No leaders yet"
                        description="Play a quiz this week to be the first on the board."
                        />
                    }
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


                <div className="col-span-4">
                    <ComponentWrapper
                    data={createdQuizzes.data}
                    isLoading={createdQuizzes.isLoading}
                    error={createdQuizzes.error}
                    isEmpty={(data) => data.results.length === 0}
                    noResultComponent={
                        <NoResult
                        icon="trophy"
                        title="No quizzes yet"
                        description="Quizzes you create will show up here."
                        />
                    }
                    >
                        {
                            createdQuizzes.data && 
                            <CreatedQuizzes
                            quizzes={createdQuizzes.data.results}
                            />
                        }
                    </ComponentWrapper>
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
        className="grid md:grid-cols-3 grid-cols-1 gap-5"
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
    const [showAll, setShowAll] = useState<boolean>(false)
    const [revealReady, setRevealReady] = useState<boolean>(false)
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
            params: {page_size: showAll ? 100 : size}
        })
        return result.data
    }

    const {data, isLoading, error} = useQuery({
        queryKey: ['categories', showAll ? 'all' : size],
        queryFn: fetchCategories,
        enabled: !!size
    })

    const effectiveLoading = showAll ? (isLoading || !revealReady) : isLoading

    useEffect(() => {
        if (!showAll) {
            setRevealReady(false)
            return
        }
        const timer = setTimeout(() => setRevealReady(true), 450)
        return () => clearTimeout(timer)
    }, [showAll])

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

                    <div className="section-heading">
                        <div>
                            <span className="eyebrow">CHOOSE YOUR ADVENTURE</span>
                            <h2 className="heading">Pick a category</h2>
                        </div>
                    </div>

                    <Button
                    variant={'link'}
                    className="font-bold"
                    aria-expanded={showAll}
                    onClick={() => setShowAll(value => !value)}
                    >
                        {showAll ? "Show Less" : "Show All"}
                        <ArrowRight
                        className={showAll ? "rotate-90 transition-transform duration-300" : "transition-transform duration-300"}
                        />
                    </Button>
                    </div>

                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">

                    <ComponentWrapper
                    data={data}
                    isLoading={effectiveLoading}
                    error={error}
                    >
                        {
                            data &&
                            data.results.map((category:CategoryWithCount, index:number)=>{
                                return (
                                    <div
                                    key={`${showAll}-${category.id}`}
                                    className="animate-[popIn_0.45s_ease-out_both] "
                                    style={{ animationDelay: `${index * 60}ms` }}
                                    >
                                        <CategoryCard
                                        category={category}
                                        icon={icons[index % icons.length]}
                                        tone={tones[index % tones.length]}
                                        onStart={()=>{
                                            setSelectedCategory({name:category.name, id: category.id})
                                            setSelectedDifficulty(null)
                                            setShowDifficulty(true)
                                        }}
                                        />
                                    </div>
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

const hostedTones = ['sage', 'lavender', 'peach'] as const

const CreatedQuizzes = ({quizzes}:{quizzes: QuizWithMetaData[]}) => {
    const navigate = useNavigate()

    return (
        <section
        className="hosted-section"
        >

            <div className="section-heading">
                <div>
                    <span className="eyebrow">QUIZZES</span>
                    <h2 className="heading">Recently Created Quizzes</h2>
                </div>

                <Button
                variant={'link'}
                className="font-bold"
                onClick={()=>navigate("/dashboard/hosted-quiz")}
                >
                    Browse all
                    <ArrowRight/>
                </Button>
            </div>

            <div className="hosted-list">

                {
                    quizzes.map((quiz, index) => (
                        <QuizCard
                        key={quiz.id}
                        quiz={quiz}
                        tone={hostedTones[index % hostedTones.length]}
                        />
                    ))
                }

            </div>


        </section>
    )
}


export default DashboardPage
