-- CreateEnum
CREATE TYPE "DeliveryType" AS ENUM ('SCHEDULED', 'NOW');

-- AlterTable
ALTER TABLE "Order" ADD COLUMN "deliveryPrice" DOUBLE PRECISION NOT NULL DEFAULT 0;
ALTER TABLE "Order" ADD COLUMN "deliveryType" "DeliveryType";
ALTER TABLE "Order" ADD COLUMN "deliveryTimeSlot" TEXT;
ALTER TABLE "Order" ADD COLUMN "notes" TEXT;
