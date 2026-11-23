-- CreateEnum
CREATE TYPE "ExhibitorStatus" AS ENUM ('Invited', 'Confirmed', 'Withdrawn');

-- CreateEnum
CREATE TYPE "AllocationStatus" AS ENUM ('Active', 'Released');

-- CreateEnum
CREATE TYPE "BoothStatus" AS ENUM ('Available', 'Unavailable', 'Reserved');

-- CreateTable
CREATE TABLE "exhibitors" (
    "id" TEXT NOT NULL,
    "expoId" TEXT NOT NULL,
    "companyName" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "contactEmail" TEXT NOT NULL,
    "contactPhone" TEXT,
    "websiteUrl" TEXT,
    "description" TEXT,
    "category" TEXT,
    "status" "ExhibitorStatus" NOT NULL DEFAULT 'Invited',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exhibitors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "showcase_zones" (
    "id" TEXT NOT NULL,
    "expoId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "position" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "showcase_zones_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booth_allocations" (
    "id" TEXT NOT NULL,
    "boothId" TEXT NOT NULL,
    "exhibitorId" TEXT NOT NULL,
    "allocatedById" TEXT NOT NULL,
    "status" "AllocationStatus" NOT NULL DEFAULT 'Active',
    "allocatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "releasedAt" TIMESTAMP(3),

    CONSTRAINT "booth_allocations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "booths" (
    "id" TEXT NOT NULL,
    "zoneId" TEXT NOT NULL,
    "boothCode" TEXT NOT NULL,
    "status" "BoothStatus" NOT NULL DEFAULT 'Available',
    "description" TEXT,
    "sizeDescription" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "booths_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "exhibitors_expoId_idx" ON "exhibitors"("expoId");

-- CreateIndex
CREATE UNIQUE INDEX "showcase_zones_expoId_name_key" ON "showcase_zones"("expoId", "name");

-- CreateIndex
CREATE INDEX "booth_allocations_boothId_idx" ON "booth_allocations"("boothId");

-- CreateIndex
CREATE INDEX "booth_allocations_exhibitorId_idx" ON "booth_allocations"("exhibitorId");

-- CreateIndex
CREATE INDEX "booth_allocations_allocatedById_idx" ON "booth_allocations"("allocatedById");

-- CreateIndex
CREATE UNIQUE INDEX "booths_zoneId_boothCode_key" ON "booths"("zoneId", "boothCode");

-- AddForeignKey
ALTER TABLE "exhibitors" ADD CONSTRAINT "exhibitors_expoId_fkey" FOREIGN KEY ("expoId") REFERENCES "expos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "showcase_zones" ADD CONSTRAINT "showcase_zones_expoId_fkey" FOREIGN KEY ("expoId") REFERENCES "expos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booth_allocations" ADD CONSTRAINT "booth_allocations_boothId_fkey" FOREIGN KEY ("boothId") REFERENCES "booths"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booth_allocations" ADD CONSTRAINT "booth_allocations_exhibitorId_fkey" FOREIGN KEY ("exhibitorId") REFERENCES "exhibitors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booth_allocations" ADD CONSTRAINT "booth_allocations_allocatedById_fkey" FOREIGN KEY ("allocatedById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "booths" ADD CONSTRAINT "booths_zoneId_fkey" FOREIGN KEY ("zoneId") REFERENCES "showcase_zones"("id") ON DELETE CASCADE ON UPDATE CASCADE;
