/*
  Warnings:

  - You are about to drop the column `videoAnalysis` on the `Interview` table. All the data in the column will be lost.
  - You are about to drop the column `videoUrl` on the `Interview` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Interview" DROP COLUMN "videoAnalysis",
DROP COLUMN "videoUrl";
