-- CreateEnum
CREATE TYPE "RegistrationStatus" AS ENUM ('Registered', 'Cancelled');

-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('NotCheckedIn', 'CheckedIn');

-- CreateEnum
CREATE TYPE "SessionType" AS ENUM ('Presentation', 'Speech', 'Panel', 'Demonstration');

-- CreateEnum
CREATE TYPE "SessionStatus" AS ENUM ('Scheduled', 'Cancelled', 'Completed');

-- CreateEnum
CREATE TYPE "ParticipantRole" AS ENUM ('Speaker', 'Presenter', 'Panelist', 'Moderator');

-- CreateTable
CREATE TABLE "visitor_registrations" (
    "id" TEXT NOT NULL,
    "expoId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "organization" TEXT,
    "registrationStatus" "RegistrationStatus" NOT NULL DEFAULT 'Registered',
    "attendanceStatus" "AttendanceStatus" NOT NULL DEFAULT 'NotCheckedIn',
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkedInAt" TIMESTAMP(3),
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "visitor_registrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stages" (
    "id" TEXT NOT NULL,
    "expoId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "capacity" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "stages_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "expoId" TEXT NOT NULL,
    "stageId" TEXT NOT NULL,
    "createdById" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "type" "SessionType" NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3) NOT NULL,
    "status" "SessionStatus" NOT NULL DEFAULT 'Scheduled',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "session_participants" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organization" TEXT,
    "bio" TEXT,
    "participantRole" "ParticipantRole" NOT NULL DEFAULT 'Speaker',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "session_participants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "visitor_registrations_expoId_email_idx" ON "visitor_registrations"("expoId", "email");

-- CreateIndex
CREATE INDEX "visitor_registrations_expoId_registrationStatus_idx" ON "visitor_registrations"("expoId", "registrationStatus");

-- CreateIndex
CREATE UNIQUE INDEX "stages_expoId_name_key" ON "stages"("expoId", "name");

-- CreateIndex
CREATE INDEX "sessions_expoId_idx" ON "sessions"("expoId");

-- CreateIndex
CREATE INDEX "sessions_stageId_startAt_endAt_idx" ON "sessions"("stageId", "startAt", "endAt");

-- CreateIndex
CREATE INDEX "sessions_createdById_idx" ON "sessions"("createdById");

-- CreateIndex
CREATE INDEX "session_participants_sessionId_idx" ON "session_participants"("sessionId");

-- AddForeignKey
ALTER TABLE "visitor_registrations" ADD CONSTRAINT "visitor_registrations_expoId_fkey" FOREIGN KEY ("expoId") REFERENCES "expos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stages" ADD CONSTRAINT "stages_expoId_fkey" FOREIGN KEY ("expoId") REFERENCES "expos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_expoId_fkey" FOREIGN KEY ("expoId") REFERENCES "expos"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_stageId_fkey" FOREIGN KEY ("stageId") REFERENCES "stages"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "session_participants" ADD CONSTRAINT "session_participants_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "sessions"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- CreateIndex
CREATE UNIQUE INDEX "visitor_registrations_expo_active_email_key"
ON "visitor_registrations" ("expoId", "email")
WHERE "registrationStatus" = 'Registered';

