ALTER TABLE "NotificationLog" ADD COLUMN "providerMessageId" TEXT;

CREATE UNIQUE INDEX "NotificationLog_providerMessageId_key" ON "NotificationLog"("providerMessageId");
