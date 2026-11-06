import api from "../utils/api";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query"

import type {
    CreateQuizWithQuestionInput,
    QuizWithSessionResponse,
    UpdateQuizInput,
    QuizResponse
} from "@quizzy/shared"

type UpdateQuizPayload = UpdateQuizInput & { id: string }

interface UseQuizOptions {
    quizId?:string
    onCreateSuccess?: (data: QuizWithSessionResponse) => void
    onUpdateSuccess?: (data: QuizResponse) => void
}



export function useQuiz({
    quizId,
    onCreateSuccess,
    onUpdateSuccess
}: UseQuizOptions){
    const queryClient = useQueryClient();

    const fetchQuiz = async ():Promise<QuizResponse> => {
        const  response = await api.get(`/quiz/${quizId}/`)
        return response.data
    }

    const {data:quiz, isLoading: isFetching} = useQuery({
        queryKey: quizId? ['quiz-details', quizId] : ['quiz-details-temp'],
        queryFn: fetchQuiz,
        enabled: !!quizId
    })

    // create or update mutation
    const createMutation = useMutation<QuizWithSessionResponse, Error, CreateQuizWithQuestionInput>({
        mutationFn: async(payload) => {
            const response = await api.post("/quiz", payload)
            return response.data
        },

        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["quizzes"] })
            console.log("Quiz created successfully", "Yohoo, let's go and spread awesomeness")
            onCreateSuccess?.(data)
        },
        onError: (error, variables) => {
            console.error(`Failed to create Quiz: ${variables.title}`, "Please check all the required fields", error)
        },

    })

    const updateMutation = useMutation<QuizResponse, Error, UpdateQuizPayload>({
        mutationFn: async ({ id, ...body }) => {
            const response = await api.patch(`/quiz/${id}/`, body)
            return response.data
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["quiz-details", data.id] })
            queryClient.invalidateQueries({ queryKey: ["quizzes"] })
            console.log("Quiz updated successfully", "Changes saved")
            onUpdateSuccess?.(data)
        },
        onError: (error, variables) => {
            console.error(`Failed to update Study group: ${variables.title ?? variables.title}`, "Please check all the required fields", error)
        },
    })

    return {
        quiz:quiz,
        isFetching,

        create: createMutation.mutate,
        createdData: createMutation.data,
        isCreating: createMutation.isPending,

        update: updateMutation.mutate,
        isUpdating: updateMutation.isPending
    }

}

