-- DropIndex
DROP INDEX "user_answers_question_id_idx";

-- CreateIndex
CREATE INDEX "user_answers_question_id_participant_id_answered_at_idx" ON "user_answers"("question_id", "participant_id", "answered_at");
