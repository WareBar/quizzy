/*
  Warnings:

  - You are about to drop the column `choice_id` on the `questions` table. All the data in the column will be lost.
  - Added the required column `category_id` to the `questions` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "questions" DROP CONSTRAINT "questions_choice_id_fkey";

-- RenameColumn (preserves existing data)
ALTER TABLE "questions" RENAME COLUMN "choice_id" TO "category_id";

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_category_id_fkey" 
    FOREIGN KEY ("category_id") REFERENCES "Category"("id") 
    ON DELETE RESTRICT ON UPDATE CASCADE;