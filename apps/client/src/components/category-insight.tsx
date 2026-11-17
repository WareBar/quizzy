import type { CategoryInsightResponse, DifficultyType } from "@quizzy/shared"
import { Lightbulb, Play } from "lucide-react"
import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { useQuiz } from "../hooks/useQuiz"
import DifficultyDialogs from "./difficulty-dialog"
import { Button } from "./ui/button"

interface CategoryInsightProps {
  data: CategoryInsightResponse
}

const CategoryInsight = ({ data }: CategoryInsightProps) => {
  const [showDifficulty, setShowDifficulty] = useState(false)
  const [selectedDifficulty, setSelectedDifficulty] =
    useState<DifficultyType | null>(null)
  const navigate = useNavigate()

  const category =
    data.categoryId && data.category
      ? { id: data.categoryId, name: data.category }
      : null

  const { create, isCreating } = useQuiz({
    onCreateSuccess: (quiz) => {
      setShowDifficulty(false)
      setSelectedDifficulty(null)
      navigate(`/dashboard/session/SOLO/${quiz.session.joinCode}`)
    },
  })

  const handleOpenChange = (open: boolean) => {
    setShowDifficulty(open)
    if (!open) setSelectedDifficulty(null)
  }

  const handleStartQuiz = () => {
    if (!category || !selectedDifficulty) return

    create({
      mode: "SOLO",
      title: `${category.name} Quiz`,
      categoryId: category.id,
      source: "MANUAL",
      difficulty: selectedDifficulty,
    })
  }

  return (
    <section className="insight-card w-full rounded-2xl border-2 border-ink border-b-8">
      <div className="insight-icon">
        <Lightbulb />
      </div>
      <span className="eyebrow">Category insight</span>
      <h2 className="heading">
        {category ? "Your strongest category" : "Keep exploring"}
      </h2>
      <p>{data.message}</p>

      {category && (
        <Button
          className="h-11 w-full justify-between bg-ink px-5"
          onClick={() => {
            setSelectedDifficulty(null)
            setShowDifficulty(true)
          }}
        >
          Play {category.name} <Play />
        </Button>
      )}

      {showDifficulty && category && (
        <DifficultyDialogs
          open={showDifficulty}
          onOpenChange={handleOpenChange}
          category={category}
          difficulty={selectedDifficulty}
          onDifficultyChange={setSelectedDifficulty}
          onSubmit={handleStartQuiz}
          isSubmitting={isCreating}
        />
      )}
    </section>
  )
}

export default CategoryInsight
