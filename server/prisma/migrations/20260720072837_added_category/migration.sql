/*
  Warnings:

  - Added the required column `choice_id` to the `questions` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "questions" ADD COLUMN     "choice_id" UUID NOT NULL;

-- CreateTable
CREATE TABLE "Category" (
    "id" UUID NOT NULL,
    "category_name" TEXT NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_choice_id_fkey" FOREIGN KEY ("choice_id") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
