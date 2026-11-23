import api from "../utils/api";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query"
import { useToast } from "./useToast";
import { getApiError } from "../lib/api-error";

import type {
    CreateQuizByModeInput,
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
    const { toast } = useToast();

    const fetchQuiz = async ():Promise<QuizResponse> => {
        const  response = await api.get(`/quiz/${quizId}/`)
        return response.data
    }

    const {data:quiz, isLoading: isFetching} = useQuery({
        queryKey: quizId? ['quiz-details', quizId] : ['quiz-details-temp'],
        queryFn: fetchQuiz,
        enabled: !!quizId
    })

    // create
    const createMutation = useMutation<QuizWithSessionResponse, Error, CreateQuizByModeInput>({
        mutationFn: async(payload) => {
            const response = await api.post("/quiz", payload)
            return response.data
        },

        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["hosted-quizzes"] })
            queryClient.invalidateQueries({ queryKey: ["categories"] })
            toast.success("Quiz created", "Yohoo, let's go and spread awesomeness")
            onCreateSuccess?.(data)
        },
        onError: (error, variables) => {
            const { detail } = getApiError(error, "Please check all the required fields")
            toast.error(`Failed to create "${variables.title}"`, detail)
        },

    })

    const updateMutation = useMutation<QuizResponse, Error, UpdateQuizPayload>({
        mutationFn: async ({ id, ...body }) => {
            const response = await api.patch(`/quiz/${id}/`, body)
            return response.data
        },
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ["quiz-details", data.id] })
            queryClient.invalidateQueries({ queryKey: ["hosted-quizzes"] })
            toast.success("Quiz updated", "Changes saved")
            onUpdateSuccess?.(data)
        },
        onError: (error, variables) => {
            const { detail } = getApiError(error, "Please check all the required fields")
            toast.error(`Failed to update "${variables.title ?? "quiz"}"`, detail)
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
