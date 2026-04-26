CREATE TYPE "public"."PaymentTransactionStatus" AS ENUM (
  'pending',
  'awaiting_customer_action',
  'awaiting_manual_confirmation',
  'paid',
  'failed',
  'cancelled'
);

CREATE TABLE "public"."PaymentTransaction" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "customerId" TEXT NOT NULL,
  "provider" TEXT NOT NULL,
  "status" "public"."PaymentTransactionStatus" NOT NULL DEFAULT 'pending',
  "amount" DECIMAL(12,2) NOT NULL,
  "currency" TEXT NOT NULL DEFAULT 'XOF',
  "reference" TEXT NOT NULL,
  "providerReference" TEXT,
  "checkoutUrl" TEXT,
  "instructions" TEXT,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "paidAt" TIMESTAMP(3),
  "expiresAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "PaymentTransaction_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "public"."NotificationLog" (
  "id" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "channel" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'queued',
  "recipient" TEXT NOT NULL,
  "subject" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "orderId" TEXT,
  "customerId" TEXT,
  "metadata" JSONB NOT NULL DEFAULT '{}',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "NotificationLog_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PaymentTransaction_reference_key" ON "public"."PaymentTransaction"("reference");
CREATE INDEX "PaymentTransaction_orderId_createdAt_idx" ON "public"."PaymentTransaction"("orderId", "createdAt");
CREATE INDEX "PaymentTransaction_customerId_createdAt_idx" ON "public"."PaymentTransaction"("customerId", "createdAt");
CREATE INDEX "PaymentTransaction_provider_status_idx" ON "public"."PaymentTransaction"("provider", "status");
CREATE INDEX "NotificationLog_type_createdAt_idx" ON "public"."NotificationLog"("type", "createdAt");
CREATE INDEX "NotificationLog_channel_status_idx" ON "public"."NotificationLog"("channel", "status");

ALTER TABLE "public"."PaymentTransaction"
  ADD CONSTRAINT "PaymentTransaction_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "public"."Order"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."PaymentTransaction"
  ADD CONSTRAINT "PaymentTransaction_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "public"."User"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "public"."NotificationLog"
  ADD CONSTRAINT "NotificationLog_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "public"."Order"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "public"."NotificationLog"
  ADD CONSTRAINT "NotificationLog_customerId_fkey"
  FOREIGN KEY ("customerId") REFERENCES "public"."User"("id")
  ON DELETE SET NULL ON UPDATE CASCADE;
