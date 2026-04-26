ALTER TABLE "public"."User"
  ADD COLUMN "addresses" JSONB NOT NULL DEFAULT '[]';

ALTER TABLE "public"."NotificationLog"
  ADD COLUMN "readAt" TIMESTAMP(3);

CREATE TABLE "public"."PasswordResetToken" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "token" TEXT NOT NULL,
  "expiresAt" TIMESTAMP(3) NOT NULL,
  "usedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "PasswordResetToken_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PasswordResetToken_token_key" ON "public"."PasswordResetToken"("token");
CREATE INDEX "PasswordResetToken_userId_createdAt_idx" ON "public"."PasswordResetToken"("userId", "createdAt");

ALTER TABLE "public"."PasswordResetToken"
  ADD CONSTRAINT "PasswordResetToken_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "public"."User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
