import { useState } from "react"
import { useParams } from "react-router-dom"
import { useQueries, useQuery } from "@tanstack/react-query"
import { ChevronDown, ChevronsDown, ChevronsUp, Search, X } from "lucide-react"
import type {
  AnsweredByUser,
  QuestionWithAnswersListResponse,
  QuestionWithAnswersResponse,
  QuizStatsListResponse,
} from "@quizzy/shared"
import api from "../../../utils/api"
import { cn } from "../../../lib/utils"
import Icon, { type IconName } from "../../../components/icon"
import KpiCard from "../../../components/kpi-card"
import ComponentWrapper from "../../../components/component-wrapper"
import NoResult from "../../../components/no-result"
import { PageHeading } from "../../../components/ui/heading"
import PageLoader from "../../../components/loading"
import { Input } from "../../../components/ui/input"
import { Button } from "../../../components/ui/button"
import { initials } from "../../../utils/initials"


const uniqueAnsweredBy = (users: AnsweredByUser[] = []) =>
    Array.from(new Map(users.map((user) => [user.id, user])).values())

export const QuizDetailPage = () => {
    const {id} = useParams()

    const fetchQuiz = async () => {
        const result = await api.get(`/quiz/${id}`)
        return result.data
    }

    const fetchQuizStats = async (): Promise<QuizStatsListResponse> => {
        const result = await api.get(`/quiz/${id}/stats`)
        return result.data
    }

    const results = useQueries({
        queries:[
            {
                queryKey: ['quiz-details', id],
                queryFn: fetchQuiz,
                enabled: !!id
            },
            {
                queryKey: ['quiz-stats', id],
                queryFn: fetchQuizStats,
                enabled: !!id
            },
        ]
    })

    const [quizDetail, stats] = results

    if (quizDetail.isLoading){
        return (
            <PageLoader
            label="Fetching quiz details"
            subLabel="Wait and sit back while we look for the details"
            />
        )
    }

    return (
        <div className="page dashboard-page">

            <PageHeading
            orientation="center"
            upper={`Details`}
            text={`${quizDetail.data.title}`}
            subText="Ready to give your brain a little stretch?"
            />

            <div className="col-span-4">
                <ComponentWrapper
                data={stats.data}
                isLoading={stats.isLoading}
                error={stats.error}
                isEmpty={(data) => data.length === 0}
                noResultComponent={
                    <NoResult
                    icon="chart"
                    title="No stats yet"
                    description="Stats will appear once this quiz has some activity."
                    />
                }
                >
                    {
                        stats.data && <QuizStats data={stats.data}/>
                    }
                </ComponentWrapper>
            </div>

            <QuestionsList
            quizId={quizDetail.data.id}
            />


        </div>
    )
}

const QuizStats = ({data}:{data:QuizStatsListResponse}) => {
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

const QuestionsList = ({quizId}:{quizId:string}) => {
    const [search, setSearch] = useState("")
    const [expanded, setExpanded] = useState<Set<string>>(new Set())

    const fetchQuizQuestions = async (): Promise<QuestionWithAnswersListResponse> => {
        const result = await api.get(`/quiz/${quizId}/questions`, {
            params: { page_size: 100 },
        })
        return result.data
    }

    const {data, isLoading, error} = useQuery<QuestionWithAnswersListResponse>({
        queryKey:['questions-list', quizId],
        queryFn: fetchQuizQuestions,
        enabled: !!quizId
    })

    const questions = data?.results ?? []
    const totalQuestions = data?.total ?? 0
    const term = search.trim().toLowerCase()
    const filtered = term
        ? questions.filter((question) => question.questionText.toLowerCase().includes(term))
        : questions

    const allExpanded = filtered.length > 0 && filtered.every((question) => expanded.has(question.id))
    const anyExpanded = filtered.some((question) => expanded.has(question.id))

    const expandAll = () => setExpanded(new Set(filtered.map((question) => question.id)))
    const collapseAll = () => setExpanded(new Set())

    return (
        <section className="mt-12">
            <div className="section-heading mb-4 flex-wrap">
                <div>
                    <span className="eyebrow">THE QUESTIONS</span>
                    <h2 className="heading">What&apos;s inside this quiz</h2>
                    <span className="text-muted-foreground text-sm">
                        {term
                            ? `${filtered.length} of ${questions.length} loaded questions`
                            : questions.length < totalQuestions
                                ? `${questions.length} of ${totalQuestions} questions`
                                : `${totalQuestions} questions in this quiz`}
                    </span>
                </div>

                <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    <div className="relative w-full sm:w-64">
                        <Search
                        size={16}
                        className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted-foreground"
                        aria-hidden="true"
                        />
                        <Input
                        type="search"
                        aria-label="Search questions"
                        placeholder="Search questions..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        onKeyDown={(event) => {
                            if (event.key === "Escape") setSearch("")
                        }}
                        className="h-9 rounded-xl pr-9 pl-9 text-sm shadow-[0_2px_0_0_var(--border)] [&::-webkit-search-cancel-button]:hidden"
                        />
                        {search && (
                            <button
                            type="button"
                            aria-label="Clear search"
                            onClick={() => setSearch("")}
                            className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-ink"
                            >
                                <X size={14} aria-hidden="true" />
                            </button>
                        )}
                    </div>

                    <Button
                    variant="outline"
                    size="sm"
                    onClick={expandAll}
                    disabled={filtered.length === 0 || allExpanded}
                    className="h-9 gap-1.5 rounded-xl border-border px-3 text-xs font-bold"
                    >
                        <ChevronsDown size={15} aria-hidden="true" />
                        Expand all
                    </Button>

                    <Button
                    variant="outline"
                    size="sm"
                    onClick={collapseAll}
                    disabled={!anyExpanded}
                    className="h-9 gap-1.5 rounded-xl border-border px-3 text-xs font-bold"
                    >
                        <ChevronsUp size={15} aria-hidden="true" />
                        Collapse all
                    </Button>
                </div>
            </div>

            <ComponentWrapper
            data={data}
            isLoading={isLoading}
            error={error}
            isEmpty={(value) => value.results.length === 0}
            noResultComponent={
                <NoResult
                icon="brain"
                title="No questions yet"
                description="Questions added to this quiz will show up here."
                />
            }
            >
                {filtered.length === 0 ? (
                    <NoResult
                    icon="brain"
                    title="No matching questions"
                    description="Try a different search term."
                    />
                ) : (
                    <div className="history-list">
                        {filtered.map((question, index) => (
                            <QuestionItem
                            key={question.id}
                            question={question}
                            number={index + 1}
                            isOpen={expanded.has(question.id)}
                            onToggle={(isOpen) => setExpanded((previous) => {
                                const next = new Set(previous)
                                if (isOpen) next.add(question.id)
                                else next.delete(question.id)
                                return next
                            })}
                            />
                        ))}
                    </div>
                )}
            </ComponentWrapper>
        </section>
    )
}

const QuestionItem = ({
    question,
    number,
    isOpen,
    onToggle,
}:{
    question: QuestionWithAnswersResponse
    number: number
    isOpen: boolean
    onToggle: (isOpen: boolean) => void
}) => {
    return (
        <details
        className="history-group"
        open={isOpen}
        onToggle={(event) => onToggle(event.currentTarget.open)}
        >
            <summary className="history-group-head">
                <span className="category-icon sage size-11 font-bold">
                    {number}
                </span>
                <span className="min-w-0">
                    <strong className="block truncate">{question.questionText}</strong>
                    <small>{question.choices.length} choices</small>
                </span>
                <span className="history-avg">
                    <strong>{question.points}</strong>
                    <small>points</small>
                </span>
                <ChevronDown size={20} className="history-chevron" aria-hidden="true" />
            </summary>

            <div className="history-items grid gap-3 p-4 md:grid-cols-2">
                {question.choices.map((choice, choiceIndex) => (
                    <div
                    key={choice.id}
                    className={cn(
                        "rounded-xl border bg-card p-3 text-sm",
                        choice.isCorrect
                            ? "border-success bg-success/15 text-success"
                            : "border-border text-muted-foreground"
                    )}
                    >
                        <div className="flex items-center gap-3">
                            <span
                            className={cn(
                                "flex size-8 shrink-0 items-center justify-center rounded-md border text-xs font-bold",
                                choice.isCorrect
                                    ? "border-success/60 bg-success text-white"
                                    : "border-border"
                            )}
                            >
                                {choice.isCorrect
                                    ? <Icon name="check" size={16} />
                                    : String.fromCharCode(65 + choiceIndex)}
                            </span>
                            <p className="min-w-0 font-semibold">{choice.choiceText}</p>
                            {choice.isCorrect && (
                                <span className="ml-auto shrink-0 text-xs font-bold uppercase">
                                    Correct
                                </span>
                            )}
                        </div>

                        {choice.explanation && (
                            <p className="mt-2 border-t border-border/60 pt-2 text-xs leading-relaxed text-muted-foreground">
                                <span className="font-bold text-ink">Explanation: </span>
                                {choice.explanation}
                            </p>
                        )}

                        {uniqueAnsweredBy(choice.answeredBy).length > 0 && (
                            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border/60 pt-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                                    Answered by
                                </span>
                                {uniqueAnsweredBy(choice.answeredBy).map((user) => (
                                    <span
                                    key={user.id}
                                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 py-0.5 pr-2 pl-0.5"
                                    >
                                        <span
                                        className="avatar shrink-0 overflow-hidden text-[9px]"
                                        style={{ width: 22, height: 22 }}
                                        >
                                            {user.avatar ? (
                                                <img src={user.avatar} alt="" className="size-full object-cover" />
                                            ) : (
                                                initials(user.username)
                                            )}
                                        </span>
                                        <span className="max-w-24 truncate text-xs font-semibold">
                                            {user.username}
                                        </span>
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </details>
    )
}
