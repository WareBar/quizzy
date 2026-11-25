export const ANSWER_GRACE_MS = 1000;

export type QuestionStartTime = string | Date | null | undefined;

export const getQuestionDeadline = (
    questionStartedAt: QuestionStartTime,
    secondsPerQuestion: number,
): number | null => {
    if (!questionStartedAt) return null;

    const startedAt = questionStartedAt instanceof Date
        ? questionStartedAt.getTime()
        : new Date(questionStartedAt).getTime();

    if (!Number.isFinite(startedAt) || !Number.isFinite(secondsPerQuestion)) return null;

    return startedAt + secondsPerQuestion * 1000;
};

export const getRemainingSeconds = (
    questionStartedAt: QuestionStartTime,
    secondsPerQuestion: number,
    now: number = Date.now(),
): number | null => {
    const deadline = getQuestionDeadline(questionStartedAt, secondsPerQuestion);
    if (deadline === null) return null;

    return Math.min(secondsPerQuestion, Math.max(0, Math.ceil((deadline - now) / 1000)));
};
