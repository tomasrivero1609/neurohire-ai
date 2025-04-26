-- CreateTable
CREATE TABLE "Interview" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "candidate" TEXT,
    "age" INTEGER,
    "phone" TEXT,
    "email" TEXT,
    "messages" JSONB NOT NULL,
    "summary" JSONB,

    CONSTRAINT "Interview_pkey" PRIMARY KEY ("id")
);
