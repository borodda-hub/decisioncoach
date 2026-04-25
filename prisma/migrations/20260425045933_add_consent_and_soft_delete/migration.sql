-- AlterTable
ALTER TABLE "sessions" ADD COLUMN     "deletedAt" TIMESTAMP(3);

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "consentedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "sessions_deletedAt_idx" ON "sessions"("deletedAt");
