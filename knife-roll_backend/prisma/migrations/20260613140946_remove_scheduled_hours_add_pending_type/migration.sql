/*
  Warnings:

  - You are about to drop the column `scheduled_hours` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "shifts" ADD COLUMN     "pending_type" TEXT,
ALTER COLUMN "incentive" DROP DEFAULT;

-- AlterTable
ALTER TABLE "users" DROP COLUMN "scheduled_hours",
ALTER COLUMN "base_pay_rate" DROP NOT NULL,
ALTER COLUMN "base_pay_rate" DROP DEFAULT;
