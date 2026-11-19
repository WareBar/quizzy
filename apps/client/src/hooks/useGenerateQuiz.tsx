import { useMutation } from "@tanstack/react-query";
import api from "../utils/api";
import { useToast } from "./useToast";
import { getApiError } from "../lib/api-error";
import type { AiQuizResponse, GenerateQuizInput } from "@quizzy/shared";

export function useGenerateQuiz() {
  const { toast } = useToast();

  const mutation = useMutation<AiQuizResponse, Error, GenerateQuizInput>({
    mutationFn: async (payload) => {
      const response = await api.post("/quiz/generate", payload);
      return response.data;
    },
    onSuccess: () => {
      toast.success("Quiz generated", "Your AI quiz is ready to review");
    },
    onError: (error) => {
      const { detail } = getApiError(error, "Failed to generate quiz with AI");
      toast.error("Couldn't generate quiz", detail);
    },
  });

  return {
    generate: mutation.mutate,
    isGenerating: mutation.isPending,
  };
}
