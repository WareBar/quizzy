import type { AnswersGroupByCategoryList } from "@quizzy/shared"
import { ChevronDown, PieChart } from "lucide-react"
import Icon, { type IconName } from "./icon"

const tones = ["sage", "lavender", "peach"] as const
const categoryIcons: IconName[] = ["brain", "palette", "globe"]

const AnswersGroupByCategorySection = ({ data }: { data: AnswersGroupByCategoryList }) => {
    return (
        <section>
            <div className="section-heading mb-2">
                <div>
                    <span className="eyebrow">THE ARCHIVE</span>
                    <h2 className="heading">Your Quizzes Session History</h2>
                </div>
            </div>

            {data.length === 0 ? (
                <div className="history-group flex flex-col items-center gap-2 px-6 py-10 text-center">
                    <PieChart className="size-9 text-primary" />
                    <p className="font-heading text-lg">No quiz history yet</p>
                    <span className="text-xs text-muted-foreground">
                        Finish a quiz and your category breakdown will show up here.
                    </span>
                </div>
            ) : (
                <div className="history-list">
                    {data.map((a, index) => {
                        const tone = tones[index % tones.length]
                        const icon = categoryIcons[index % categoryIcons.length]
                        return (
                            <details
                                key={a.categoryName}
                                name="categories"
                                className="history-group"
                            >
                                <summary className="history-group-head">
                                    <span className={`category-icon ${tone}`}>
                                        <Icon name={icon} size={22} />
                                    </span>
                                    <span>
                                        <strong className="capitalize">{a.categoryName}</strong>
                                        <small>
                                            {a.sessions.length} quiz {a.sessions.length === 1 ? "session" : "sessions"}
                                        </small>
                                    </span>
                                    <span className="history-avg">
                                        <strong>{a.averageScore}%</strong>
                                        <small>avg score</small>
                                    </span>
                                    <ChevronDown size={20} className="history-chevron" aria-hidden="true" />
                                </summary>

                                <div className="history-items">
                                    {a.sessions.map((s) => {
                                        const joinedDate = new Date(s.joinedAt);
                                        return (
                                            <div
                                                key={s.sessionId}
                                                className="history-item"
                                            >
                                                <span>
                                                    <span 
                                                    className="flex flex-row gap-2"
                                                    >

                                                        <strong>
                                                            {joinedDate.toLocaleDateString(undefined, {
                                                            year: "numeric",
                                                            month: "short",
                                                            day: "numeric",
                                                            })}
                                                        </strong>
                                                        <span>-</span>
                                                        <span>
                                                            {joinedDate.toLocaleTimeString(undefined, {
                                                                hour: "numeric",
                                                                minute: "2-digit",
                                                            })}
                                                        </span>
                                                        

                                                    </span>
                                                    <small>{s.quizSessionMode}</small>
                                                </span>
                                                <span className="history-score">
                                                    <strong>
                                                        {s.correctAnswer}/{s.totalQuestions}
                                                    </strong>
                                                    <small>correct</small>
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            </details>
                        )
                    })}
                </div>
            )}

        </section>
    )
}

export default AnswersGroupByCategorySection
