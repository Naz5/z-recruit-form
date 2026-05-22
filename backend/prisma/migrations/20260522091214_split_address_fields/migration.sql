-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CandidateSubmission" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "firstName" TEXT NOT NULL,
    "lastName" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "street" TEXT,
    "city" TEXT,
    "state" TEXT,
    "zipCode" TEXT,
    "country" TEXT,
    "dateOfBirth" TIMESTAMP(3) NOT NULL,
    "positionAppliedFor" TEXT NOT NULL,
    "resumePath" TEXT NOT NULL,
    "resumeFilename" TEXT NOT NULL,
    "linkedInProfile" TEXT,
    "educationLevel" TEXT NOT NULL,
    "yearsOfExperience" INTEGER,
    "skills" TEXT[],
    "previousEmployer" TEXT,
    "currentJobTitle" TEXT,
    "noticePeriod" TEXT,
    "expectedSalary" DECIMAL(12,2),
    "availabilityForInterview" TIMESTAMP(3),
    "preferredLocation" TEXT,
    "coverLetter" TEXT,
    "sourceOfApplication" TEXT NOT NULL,
    "zohoCandidateId" TEXT,

    CONSTRAINT "CandidateSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "CandidateSubmission_zohoCandidateId_key" ON "CandidateSubmission"("zohoCandidateId");

-- AddForeignKey
ALTER TABLE "CandidateSubmission" ADD CONSTRAINT "CandidateSubmission_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
