-- AlterTable
ALTER TABLE "Interview" ADD COLUMN     "jobEntryId" TEXT;

-- CreateTable
CREATE TABLE "JobEntry" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "JobEntry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "JobEntry_slug_key" ON "JobEntry"("slug");

-- AddForeignKey
ALTER TABLE "Interview" ADD CONSTRAINT "Interview_jobEntryId_fkey" FOREIGN KEY ("jobEntryId") REFERENCES "JobEntry"("id") ON DELETE SET NULL ON UPDATE CASCADE;
