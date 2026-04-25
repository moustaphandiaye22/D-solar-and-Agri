-- Convert enum categories to text without losing existing values.
ALTER TABLE "Product"
ALTER COLUMN "category" TYPE TEXT USING "category"::text;

-- The enum is no longer needed once all category values are stored as text.
DROP TYPE "public"."ProductCategory";

-- Persistent category options for the admin UI.
CREATE TABLE "ProductCategoryOption" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProductCategoryOption_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProductCategoryOption_name_key"
ON "ProductCategoryOption"("name");
