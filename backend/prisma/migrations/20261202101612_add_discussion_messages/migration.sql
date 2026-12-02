-- CreateTable
CREATE TABLE "discussion_messages" (
    "id" TEXT NOT NULL,
    "expoId" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "discussion_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "discussion_messages_expoId_createdAt_idx" ON "discussion_messages"("expoId", "createdAt");

-- CreateIndex
CREATE INDEX "discussion_messages_senderId_idx" ON "discussion_messages"("senderId");

-- AddForeignKey
ALTER TABLE "discussion_messages" ADD CONSTRAINT "discussion_messages_expoId_fkey" FOREIGN KEY ("expoId") REFERENCES "expos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "discussion_messages" ADD CONSTRAINT "discussion_messages_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
