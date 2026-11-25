import type { QuizWithMetaData } from "@quizzy/shared"
import { ArrowRight, Check, Podium } from "lucide-react"
import Icon from "./icon"
import { useNavigate } from "react-router-dom"

export default function QuizCard({
    quiz,
    tone = "sage",
    onOpen,
}: {
    quiz: QuizWithMetaData
    tone?: "sage" | "lavender" | "peach"
    onOpen?: (quiz: QuizWithMetaData) => void
}) {
    const navigate = useNavigate()
    return (
        <div className="hosted-quiz">
            <div className={`hosted-icon ${tone}`}>
                <Icon name="brain" size={26} />
            </div>

            <div className="hosted-title">
                <h3 className="heading">{quiz.title}</h3>
                <span>{quiz.category?.name ?? "Uncategorized"}</span>
            </div>

            <div className="hosted-stat hosted-questions">
                <Check size={16} />
                <span>
                    <strong>{quiz.questionCount}</strong>
                    <small>Questions</small>
                </span>
            </div>

            <div className="hosted-stat hosted-participants">
                <Podium size={16} />
                <span>
                    <strong>{quiz.sessionCount}</strong>
                    <small>Sessions</small>
                </span>
            </div>

            <button
            className="hosted-action"
            onClick={() => {
                onOpen?.(quiz)
                navigate(`/dashboard/quiz/${quiz.id}`)
            }}
            aria-label={`Open ${quiz.title}`}
            >
                <ArrowRight size={18} />
            </button>
        </div>
    )
}
