CREATE TYPE "ProductFamily" AS ENUM ('solar', 'agricultural', 'plumbing', 'electricity');

ALTER TABLE "Product"
ADD COLUMN "family" "ProductFamily" NOT NULL DEFAULT 'solar';
