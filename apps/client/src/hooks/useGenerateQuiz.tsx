import { useMutation } from "@tanstack/react-query";
import api from "../utils/api";
import type { AiQuizResponse, GenerateQuizInput } from "@quizzy/shared";

export function useGenerateQuiz() {
  const mutation = useMutation<AiQuizResponse, Error, GenerateQuizInput>({
    mutationFn: async (payload) => {
      const response = await api.post("/quiz/generate", payload);
      return response.data;
    },
    onError: (error) => {
      console.log("Failed to generate quiz with AI:", error);
    },
  });

  return {
    generate: mutation.mutate,
    isGenerating: mutation.isPending,
  };
}
