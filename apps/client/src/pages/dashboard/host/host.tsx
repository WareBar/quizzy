import { useState, type DragEvent, type FormEvent, type Dispatch, type SetStateAction, useEffect } from "react"
import { Heading, PageHeading } from "../../../components/ui/heading"
import { Button } from "../../../components/ui/button"
import Icon from "../../../components/icon"
import { cn } from "../../../lib/utils"
import manualWriting from "../../../assets/icons/writing.png"
import aiWriting from "../../../assets/icons/writing2.png"
import { Label } from "../../../components/ui/label"
import { Input } from "../../../components/ui/input"
import { Choose, type ChooseOption } from "../../../components/choose"
import { useQuery } from "@tanstack/react-query";
import { z } from "zod"
import { LiveQuizSchema, type CategoryResponse } from "@quizzy/shared"
import {
    CreateQuestionSchema,
    type CreateQuestionInput,
    type CreateChoiceInput,
    type AiQuizResponse,
} from "@quizzy/shared"
import {
    type DifficultyType,
    DIFFICULTY_POINTS,
    difficultyOptions,
    isDifficulty,
} from "@quizzy/shared"
import api from "../../../utils/api"
import ComponentWrapper from "../../../components/component-wrapper"
import { useQuiz } from "../../../hooks/useQuiz"
import { useGenerateQuiz } from "../../../hooks/useGenerateQuiz"
import { useNavigate } from "react-router-dom"
import { Notebook } from "lucide-react"


// Mirrors CreateQuizWithSessionSchema (+ difficulty, which maps to question points).
// source/categoryId are null until the user picks them.
type QuizFormState = Pick<CreateQuizPayload, 'title'> & {
    source: QuizSource | null
    categoryId: string | null
    difficulty: DifficultyType | null
    topic: string
    questionCount: number
}

// Choice: choiceText, isCorrect. `id` is client-only (React key / radio handling).
type BuilderChoice = Pick<CreateChoiceInput, 'choiceText' | 'isCorrect'> & {
    id: string
}

// Question: questionText. `explanation` lives on Choice in the schema, so it is
// kept per-question in the UI and mapped to the correct choice when building the payload.
type BuilderQuestion = Pick<CreateQuestionInput, 'questionText'> & {
    id: string
    explanation: string
    choices: BuilderChoice[]
}

type Draft = {
    isNew: boolean
    question: BuilderQuestion
}

// Final shape sent to the backend = the input of CreateQuizWithSessionSchema
// (hostId comes from the auth session; question order = array order).
type CreateQuizPayload = z.input<typeof LiveQuizSchema>
type QuizSource = NonNullable<CreateQuizPayload['source']>

//** VALIDATION

const isStep1Valid = (quiz: QuizFormState) => quiz.source !== null

const Step2Schema = LiveQuizSchema.pick({ title: true, categoryId: true })

// Draft question = the question fields the user actually types (points/categoryId are added on submit)
const QuestionDraftSchema = CreateQuestionSchema
    .pick({ questionText: true, choices: true })
    .extend({ explanation: z.string().min(1, 'Explanation is required') })

const isStep2Valid = (quiz: QuizFormState) => {
    const baseValid =
        Step2Schema.safeParse({ title: quiz.title.trim(), categoryId: quiz.categoryId }).success &&
        !!quiz.difficulty

    if (!baseValid) return false
    if (quiz.source !== 'AI') return true

    return (
        quiz.topic.trim().length > 0 &&
        Number.isInteger(quiz.questionCount) &&
        quiz.questionCount >= 1 &&
        quiz.questionCount <= 20
    )
}

const isStep3Valid = (questions: BuilderQuestion[]) => questions.length >= 1

const getStep2Message = (quiz: QuizFormState) => {
    const missing: string[] = []
    if (quiz.title.trim().length === 0) missing.push('a title')
    if (!quiz.categoryId) missing.push('a category')
    if (!quiz.difficulty) missing.push('a difficulty')

    if (quiz.source === 'AI') {
        if (quiz.topic.trim().length === 0) missing.push('a topic')
        if (
            !Number.isInteger(quiz.questionCount) ||
            quiz.questionCount < 1 ||
            quiz.questionCount > 20
        ) {
            missing.push('a question count between 1 and 20')
        }
    }

    return missing.length ? `Please add ${missing.join(', ')} to continue.` : null
}

//** */ PAYLOAD


const buildPayload = (
    quiz: QuizFormState,
    questions: BuilderQuestion[]
): CreateQuizPayload | null => {
    const { source, categoryId, difficulty } = quiz
    if (!source || !categoryId || !difficulty) return null

    const points = DIFFICULTY_POINTS[difficulty]

    return {
        title: quiz.title.trim(),
        source,
        categoryId,
        mode: 'LIVE',
        questions: questions.map((question) => {
            const explanation = question.explanation.trim()

            return {
                questionText: question.questionText.trim(),
                points,
                categoryId,
                choices: question.choices.map((choice) => ({
                    choiceText: choice.choiceText.trim(),
                    isCorrect: choice.isCorrect,
                    // schema requires explanation on every Choice -> reuse the question's explanation
                    explanation,
                })),
            }
        }),
    }
}

// Maps AI-generated questions into the editable builder shape (fresh client ids).
const toBuilderQuestions = (quiz: AiQuizResponse): BuilderQuestion[] =>
    quiz.questions.map((question) => ({
        id: crypto.randomUUID(),
        questionText: question.questionText,
        explanation: question.explanation,
        choices: question.choices.map((choice) => ({
            id: crypto.randomUUID(),
            choiceText: choice.choiceText,
            isCorrect: choice.isCorrect,
        })),
    }))

//**PAGE */

export const HostPage = () => {
    const steps = ['Choose mode', 'Build quiz', 'Review', 'Share']
    const navigate = useNavigate()
    const { 
        create, createdData,
        isCreating } = useQuiz({
            onCreateSuccess: (data) => {
                navigate(`/dashboard/session/LIVE/${data.session.joinCode}`)
            }
    })
    const { generate, isGenerating } = useGenerateQuiz()

    useEffect(()=>{
        console.log(createdData)
    },[create, createdData])

    const [step, setStep] = useState(1)
    const [quiz, setQuiz] = useState<QuizFormState>({
        source: null,
        title: '',
        categoryId: null,
        difficulty: null,
        topic: '',
        questionCount: 5,
    })
    const [questions, setQuestions] = useState<BuilderQuestion[]>([])

    const updateQuiz = (patch: Partial<QuizFormState>) =>
        setQuiz((current) => ({ ...current, ...patch }))

    const isCurrentStepValid = () => {
        if (step === 1) return isStep1Valid(quiz)
        if (step === 2) return isStep2Valid(quiz)
        if (step === 3) return isStep3Valid(questions)
        return false
    }

    const next = () => {
        if (!isCurrentStepValid()) return
        setStep((current) => Math.min(current + 1, 4))
    }

    const back = () => setStep((current) => Math.max(current - 1, 1))

    const handleStep2Proceed = () => {
        if (!isStep2Valid(quiz)) return

        if (quiz.source !== 'AI') {
            next()
            return
        }

        const { title, topic, categoryId, difficulty, questionCount } = quiz
        if (!categoryId || !difficulty) return

        generate(
            { title: title.trim(), topic: topic.trim(), categoryId, difficulty, questionCount },
            {
                onSuccess: (data) => {
                    if (!data.topicMatchesCategory) {
                        console.log('AI topic does not match category:', data.mismatchReason)
                        return
                    }

                    setQuestions(toBuilderQuestions(data))
                    setStep((current) => Math.min(current + 1, 4))
                },
            }
        )
    }

    const handleSubmit = () => {
        if (!isStep1Valid(quiz) || !isStep2Valid(quiz) || !isStep3Valid(questions)) return

        const payload = buildPayload(quiz, questions)
        if (!payload) return

        const result = LiveQuizSchema.safeParse(payload)
        if (!result.success) {
            console.error('Quiz validation failed:', result.error.issues)
            return
        }

        console.log('Quiz payload:', result.data)
        create(result.data)
    }

    return (
        <div
        className="page dashboard-page"
        >
            <PageHeading
            upper="HOST A QUIZ"
            text="Make something fun."
            subText="Create a quiz your friends will talk about tomorrow."
            orientation="center"
            />

            <div className="stepper">
                {
                    steps.map((label, i) => <div key={label} className={`${i + 1 <= step ? 'active' : ''} ${i + 1 < step ? 'done' : ''}`}><span>{i + 1 < step ? <Icon name="check" size={15} /> : i + 1}</span><b>{label}</b>{i < steps.length - 1 && <i />}</div>)
                }
            </div>

            {
                step === 1 && (
                    <section className="host-content">
                        <div className="mode-grid grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <ChoiceCard 
                            title="Create manually" 
                            text="Write every question and make it exactly yours." 
                            selected={quiz.source === 'MANUAL'} 
                            onClick={() => updateQuiz({ source: 'MANUAL' })} 
                            image={manualWriting}
                            />
                            
                            <ChoiceCard 
                            title="Generate with AI" 
                            text="Give us a topic and get an editable quiz in seconds." 
                            selected={quiz.source === 'AI'} 
                            onClick={() => updateQuiz({ source: 'AI' })}
                            image={aiWriting}
                            />
                        </div>

                        {!isStep1Valid(quiz) && (
                            <p className="mt-3 text-center text-sm text-muted-foreground">
                                Choose how you want to create your quiz to continue.
                            </p>
                        )}
                        
                        <div className="host-footer">
                            <span />
                            <Button 
                            disabled={!isStep1Valid(quiz)} 
                            onClick={next} 
                            className="button">
                                Continue<Icon name="arrow" size={18} />
                            </Button>
                        </div>
                    </section>
                )
            }

            {
                step === 2 && quiz.source && 
                <QuizPage 
                quiz={quiz}
                updateQuiz={updateQuiz}
                onBack={back}
                onProceed={handleStep2Proceed}
                isGenerating={isGenerating}
                />
            }

            {
                step === 3 && quiz.source && (
                    <QuestionBuilder
                    source={quiz.source}
                    questions={questions}
                    setQuestions={setQuestions}
                    onBack={back}
                    onSubmit={handleSubmit}
                    isCreating={isCreating}
                    />
                )
            }


        </div>
    )
}



export const ChoiceCard = ({
  title,
  text,
  image,
  selected,
  onClick,
}: {
  title: string;
  text: string;
  image: string;
  selected?: boolean;
  onClick: () => void;
}) => {
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={selected}
      onClick={onClick}
      style={{ backgroundImage: `url(${image})` }}
      className={cn(
        "relative flex h-auto min-h-40 w-full flex-col items-start justify-start gap-2 overflow-hidden whitespace-normal text-left",
        // background image: bottom-right, no repeat, scales with breakpoint
        "bg-no-repeat bg-position-[right_0.5rem_bottom_0.5rem] bg-size-[6rem] sm:bg-size-[8rem] lg:bg-size-[10rem]",
        // keep text clear of the mascot
        "p-4 pr-28 sm:p-5 sm:pr-40 lg:p-6 lg:pr-48",
        selected && "border-primary ring-2 ring-primary/40 bg-primary/5"
      )}
    >


      <Heading level={3} className="text-base sm:text-lg">
        {title}
      </Heading>

      <p className="text-sm font-normal text-muted-foreground sm:text-base">
        {text}
      </p>

      <span className="choice-arrow mt-auto">
        <Icon name="arrow" />
      </span>
    </Button>
  );
};



const QuizPage = ({
    quiz,
    updateQuiz,
    onBack,
    onProceed,
    isGenerating,
}: {
    quiz: QuizFormState
    updateQuiz: (patch: Partial<QuizFormState>) => void
    onBack: () => void
    onProceed: () => void
    isGenerating: boolean
}) => {
    const valid = isStep2Valid(quiz)
    const message = getStep2Message(quiz)
    const isAI = quiz.source === 'AI'

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        if (!isStep2Valid(quiz) || isGenerating) return
        onProceed()
    }



    // fetch the categories here
    const fetchCategories = async (): Promise<{ results: CategoryResponse[] }> => {
        const response = await api.get("/category")
        return response.data
    }

    const {data, isLoading, error} = useQuery({
        queryKey: ["categories"],
        queryFn: fetchCategories
    })

    const categoryOptions: ChooseOption[] =
        data?.results.map((category) => ({ id: category.id, value: category.name })) ?? []
    
    return (
        <section
        className="host-content form-panel"
        >
            <div className="panel-head">
                <div>
                    <span className="section-kicker">A little context</span>
                    <Heading level={2}>What should we quiz about?</Heading>
                </div>
            </div>

            <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3"
            >

                {/* quiz title */}
                <div className="">
                    <Label className="pl-1 pb-2">Quiz title</Label>
                    <Input
                    type='text'
                    value={quiz.title}
                    onChange={(event) => updateQuiz({ title: event.target.value })}
                    placeholder="Give your quiz a memorable name"
                    className="p-5 placeholder:font-heading"
                    />
                </div>

                <div className="grid grid-cols-2 gap-2">
                    {/* category */}
                    <div className="">
                        <Label className="pl-1 pb-2">Category</Label>
                        <ComponentWrapper
                        data={data}
                        isLoading={isLoading}
                        error={error}
                        >
                            <Choose
                                options={categoryOptions}
                                onChange={(option: ChooseOption) => updateQuiz({ categoryId: option.id })}
                                className="p-5"
                            />
                        </ComponentWrapper>
                    </div>


                    {/* difficulty */}
                    <div className="">
                        <Label className="pl-1 pb-2">Difficulty</Label>
                        <Choose
                        options={difficultyOptions}
                        onChange={(option: ChooseOption) =>
                            updateQuiz({ difficulty: isDifficulty(option.id) ? option.id : null })
                        }
                        className="p-5"    
                        />
                    </div>

                </div>

                {isAI && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto]">
                        {/* topic */}
                        <div className="">
                            <Label className="pl-1 pb-2">Topic</Label>
                            <Input
                            type='text'
                            value={quiz.topic}
                            onChange={(event) => updateQuiz({ topic: event.target.value })}
                            placeholder="e.g. The fall of the Roman Empire"
                            className="p-5 placeholder:font-heading"
                            />
                        </div>

                        {/* number of questions */}
                        <div className="">
                            <Label className="pl-1 pb-2">Questions</Label>
                            <Input
                            type='number'
                            min={1}
                            max={20}
                            value={quiz.questionCount}
                            onChange={(event) => updateQuiz({ questionCount: Number(event.target.value) })}
                            className="p-5 w-28"
                            />
                        </div>
                    </div>
                )}

                {!valid && message && (
                    <p className="text-sm text-muted-foreground">{message}</p>
                )}


                <div className="flex items-center justify-between mt-5">
                    <Button 
                    type="button"
                    variant={'ghost'}
                    className="font-bold p-5"
                    onClick={onBack}
                    >Back</Button>
                    <Button 
                    variant={'default'}
                    className="font-bold p-5 rounded-full"
                    type="submit"
                    disabled={!valid || isGenerating}
                    >{isAI && isGenerating ? 'Generating…' : 'Proceed'}</Button>
                </div>

            </form>
        </section>
    )
}


const makeChoice = (): BuilderChoice => ({
    id: crypto.randomUUID(),
    choiceText: "",
    isCorrect: false,
})

const makeQuestion = (): BuilderQuestion => ({
    id: crypto.randomUUID(),
    questionText: "",
    explanation: "",
    choices: Array.from({ length: 4 }, makeChoice),
})

const QuestionBuilder = ({
    source,
    questions,
    setQuestions,
    onBack,
    onSubmit,
    isCreating
}: {
    source: QuizSource
    questions: BuilderQuestion[]
    setQuestions: Dispatch<SetStateAction<BuilderQuestion[]>>
    onBack: () => void
    onSubmit: () => void,
    isCreating: boolean
}) => {
    // Only open a blank editor on first visit; when coming back, keep the saved questions as-is.
    const [draft, setDraft] = useState<Draft | null>(() =>
        questions.length === 0
            ? { isNew: true, question: makeQuestion() }
            : null
    )
    const [draggingId, setDraggingId] = useState<string | null>(null)
    const [overId, setOverId] = useState<string | null>(null)

    const startNewQuestion = () => {
        if (draft) return
        setDraft({ isNew: true, question: makeQuestion() })
    }

    const editQuestion = (question: BuilderQuestion) => {
        if (draft) return
        setDraft({
            isNew: false,
            question: { ...question, choices: question.choices.map((choice) => ({ ...choice })) },
        })
    }

    const removeQuestion = (id: string) =>
        setQuestions((prev) => prev.filter((question) => question.id !== id))

    const updateDraft = (patch: Partial<Pick<BuilderQuestion, 'questionText' | 'explanation'>>) =>
        setDraft((current) =>
            current
                ? { ...current, question: { ...current.question, ...patch } }
                : current
        )

    const updateDraftChoice = (
        choiceId: string,
        patch: Partial<Pick<BuilderChoice, 'choiceText' | 'isCorrect'>>
    ) =>
        setDraft((current) =>
            current
                ? {
                    ...current,
                    question: {
                        ...current.question,
                        choices: current.question.choices.map((choice) =>
                            choice.id === choiceId ? { ...choice, ...patch } : choice
                        ),
                    },
                }
                : current
        )

    const setCorrectChoice = (choiceId: string) =>
        setDraft((current) =>
            current
                ? {
                    ...current,
                    question: {
                        ...current.question,
                        choices: current.question.choices.map((choice) => ({
                            ...choice,
                            isCorrect: choice.id === choiceId,
                        })),
                    },
                }
                : current
        )

    const addDraftChoice = () =>
        setDraft((current) =>
            current
                ? {
                    ...current,
                    question: {
                        ...current.question,
                        choices: [...current.question.choices, makeChoice()],
                    },
                }
                : current
        )

    const removeDraftChoice = (choiceId: string) =>
        setDraft((current) =>
            current && current.question.choices.length > 2
                ? {
                    ...current,
                    question: {
                        ...current.question,
                        choices: current.question.choices.filter(
                            (choice) => choice.id !== choiceId
                        ),
                    },
                }
                : current
        )

    const cancelDraft = () => setDraft(null)

    const saveDraft = () => {
        if (!draft || !canSave) return

        if (draft.isNew) {
            setQuestions((prev) => [...prev, draft.question])
        } else {
            setQuestions((prev) =>
                prev.map((question) =>
                    question.id === draft.question.id ? draft.question : question
                )
            )
        }

        setDraft(null)
    }

    const draftResult = draft
        ? QuestionDraftSchema.safeParse({
            questionText: draft.question.questionText.trim(),
            explanation: draft.question.explanation.trim(),
            choices: draft.question.choices.map(({ choiceText, isCorrect }) => ({
                choiceText: choiceText.trim(),
                isCorrect,
                explanation: draft.question.explanation.trim(),
            })),
        })
        : null
    // Validated by the same zod rules as the backend: question text, >= 2 non-empty choices,
    // and at least one correct answer.
    const canSave = draftResult?.success ?? false

    if (draftResult && !draftResult.success) {
        console.log(
            'Draft blocked:',
            draftResult.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`)
        )
    }

    const canFinish = isStep3Valid(questions)

    const handleFinish = () => {
        if (!canFinish) return
        onSubmit()
    }

    const moveQuestion = (fromId: string, toId: string) => {
        setQuestions((prev) => {
            const fromIndex = prev.findIndex((question) => question.id === fromId)
            const toIndex = prev.findIndex((question) => question.id === toId)

            if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
                return prev
            }

            const reordered = [...prev]
            const [moved] = reordered.splice(fromIndex, 1)
            reordered.splice(toIndex, 0, moved)
            return reordered
        })
    }

    const handleDragStart = (event: DragEvent<HTMLDivElement>, id: string) => {
        event.dataTransfer.effectAllowed = 'move'
        event.dataTransfer.setData('text/plain', id)
        setDraggingId(id)
    }

    const handleDrop = (event: DragEvent<HTMLElement>, targetId: string) => {
        event.preventDefault()

        if (draggingId) {
            moveQuestion(draggingId, targetId)
        }

        setDraggingId(null)
        setOverId(null)
    }

    const renderEditor = (
        question: BuilderQuestion,
        isNew: boolean,
        index?: number
    ) => (
        <article className="builder-question editing" key={question.id}>
            <div className="drag">
                <Icon name="drag" />
                <span>{isNew ? 'NEW QUESTION' : `QUESTION ${(index ?? 0) + 1}`}</span>
            </div>

            <div className="builder-field">
                <Label htmlFor={`question-${question.id}`}>Question text</Label>
                <Input
                    id={`question-${question.id}`}
                    type="text"
                    value={question.questionText}
                    placeholder="Which planet is known as the Red Planet?"
                    className="h-11 rounded-xl"
                    onChange={(event) => updateDraft({ questionText: event.target.value })}
                />
            </div>

            <div className="builder-field">
                <Label>
                    Choices
                    <span className="builder-label-note">Select one correct answer</span>
                </Label>
                <div className="builder-options">
                    {question.choices.map((choice, choiceIndex) => {
                        const letter = String.fromCharCode(65 + choiceIndex)

                        return (
                            <div
                                key={choice.id}
                                className={cn('builder-choice', choice.isCorrect && 'correct')}
                            >
                                <input
                                    type="radio"
                                    className="choice-radio"
                                    name={`correct-${question.id}`}
                                    checked={choice.isCorrect}
                                    onChange={() => setCorrectChoice(choice.id)}
                                    aria-label={`Mark choice ${letter} as correct`}
                                />
                                <span>{letter}</span>
                                <Input
                                    type="text"
                                    value={choice.choiceText}
                                    placeholder={`Choice ${letter}`}
                                    className="choice-input"
                                    aria-label={`Choice ${letter}`}
                                    onChange={(event) =>
                                        updateDraftChoice(choice.id, {
                                            choiceText: event.target.value,
                                        })
                                    }
                                />
                                <button
                                    type="button"
                                    className="choice-remove"
                                    aria-label="Remove choice"
                                    title="Remove choice"
                                    disabled={question.choices.length <= 2}
                                    onClick={() => removeDraftChoice(choice.id)}
                                >
                                    <Icon name="close" size={13} />
                                </button>
                            </div>
                        )
                    })}
                </div>

                <button
                    type="button"
                    className="builder-add-choice"
                    onClick={addDraftChoice}
                >
                    <Icon name="plus" size={14} />
                    Add choice
                </button>
            </div>

            <div className="builder-field">
                <Label htmlFor={`explanation-${question.id}`}>Explanation</Label>
                <textarea
                    id={`explanation-${question.id}`}
                    className="builder-explanation-input"
                    rows={2}
                    value={question.explanation}
                    placeholder="Explain why the correct answer is right"
                    onChange={(event) => updateDraft({ explanation: event.target.value })}
                />
            </div>

            {!canSave && (
                <p className="text-sm text-muted-foreground">
                    Add the question text, fill in every choice, mark one correct answer, and add an explanation to save.
                </p>
            )}

            <div className="builder-form-actions">
                <Button variant="ghost" className="button" onClick={cancelDraft}>
                    Cancel
                </Button>
                <Button className="button" onClick={saveDraft} disabled={!canSave}>
                    Save
                </Button>
            </div>
        </article>
    )

    return (
        <section className="host-content builder-panel">
            <div className="panel-head">
                <div>
                    <span className="section-kicker">
                        {source === 'AI' ? 'AI GENERATED · FULLY EDITABLE' : 'QUESTION BUILDER'}
                    </span>
                    <Heading level={2}>Polish your questions</Heading>
                </div>

                <Button
                    variant="outline"
                    className="button"
                    onClick={startNewQuestion}
                    disabled={Boolean(draft)}
                >
                    Add question
                    <Icon name="plus" size={18} />
                </Button>
            </div>

            {questions.length === 0 && !draft && (
                <p className="builder-empty">
                    No questions yet. Add your first question to get started.
                </p>
            )}

            {questions.map((question, questionIndex) =>
                draft && !draft.isNew && draft.question.id === question.id ? (
                    renderEditor(draft.question, false, questionIndex)
                ) : (
                    <article
                        className={cn(
                            'builder-question',
                            draggingId === question.id && 'dragging',
                            overId === question.id && draggingId !== question.id && 'drag-over'
                        )}
                        key={question.id}
                        onDragOver={(event) => {
                            if (!draggingId) return
                            event.preventDefault()
                            if (overId !== question.id) setOverId(question.id)
                        }}
                        onDragLeave={() =>
                            setOverId((current) => (current === question.id ? null : current))
                        }
                        onDrop={(event) => handleDrop(event, question.id)}
                    >
                        <div
                            className="drag"
                            draggable
                            onDragStart={(event) => handleDragStart(event, question.id)}
                            onDragEnd={() => {
                                setDraggingId(null)
                                setOverId(null)
                            }}
                            title="Drag to reorder"
                        >
                            <Icon name="drag" />
                            <span>QUESTION {questionIndex + 1}</span>
                        </div>

                        <div className="question-tools">
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Edit question"
                                disabled={Boolean(draft)}
                                onClick={() => editQuestion(question)}
                            >
                                <Icon name="edit" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="icon"
                                aria-label="Delete question"
                                disabled={Boolean(draft)}
                                onClick={() => removeQuestion(question.id)}
                            >
                                <Icon name="trash" />
                            </Button>
                        </div>

                        <Heading level={3}>
                            {question.questionText || 'Untitled question'}
                        </Heading>

                        <div className="builder-options">
                            {question.choices.map((choice, choiceIndex) => {
                                const letter = String.fromCharCode(65 + choiceIndex)

                                return (
                                    <div
                                        key={choice.id}
                                        className={cn(choice.isCorrect && 'correct')}
                                    >
                                        <span className="choice-check">
                                            {choice.isCorrect && (
                                                <Icon name="check" size={14} />
                                            )}
                                        </span>
                                        <span>{letter}</span>
                                        <span className="choice-text">
                                            {choice.choiceText || `Choice ${letter}`}
                                        </span>
                                    </div>
                                )
                            })}
                        </div>

                        {question.explanation.trim() && (
                            <div className="mt-3 flex items-start gap-2 rounded-xl border border-(--line) bg-(--off-white) px-3 py-2.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">
                                <Notebook
                                    size={16}
                                    className="mt-0.5 shrink-0 text-(--primary-dark)"
                                    aria-hidden="true"
                                />
                                <span className="min-w-0 wrap-break">
                                    <strong className="font-semibold text-foreground">Explanation: </strong>
                                    {question.explanation}
                                </span>
                            </div>
                        )}
                    </article>
                )
            )}

            {draft?.isNew && renderEditor(draft.question, true)}

            <Button
                variant="outline"
                className="add-question"
                onClick={startNewQuestion}
                disabled={Boolean(draft)}
            >
                <Icon name="plus" />
                Add another question
            </Button>

            {!canFinish && (
                <p className="text-center text-sm text-muted-foreground">
                    Save at least one question to finish.
                </p>
            )}

            <div className="host-footer">
                <Button variant="ghost" onClick={onBack} className="button">
                    Back
                </Button>
                <Button onClick={handleFinish} disabled={!canFinish || isCreating} className="button">
                    {isCreating? "Creating":"Finish"}
                    <Icon name="check" size={18} />
                </Button>
            </div>
        </section>
    )
}