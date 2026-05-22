import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { CompleteSubmissionSchema } from '../schemas/validation';
import { ZohoRecruitService } from '../services/zohoRecruitService';

const prisma = new PrismaClient();

/**
 * Fetches the paginated history of applications submitted by the logged-in candidate.
 * GET /api/submissions
 */
export async function getSubmissions(req: AuthenticatedRequest, res: Response) {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      return res.status(401).json({ error: 'User authenticated context not found.' });
    }

    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    // Fetch submissions matching this specific candidate, ordered by date descending
    const [submissions, total] = await prisma.$transaction([
      prisma.candidateSubmission.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      prisma.candidateSubmission.count({
        where: { userId },
      }),
    ]);

    return res.status(200).json({
      data: submissions,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[Get Submissions Error]:', error);
    return res.status(500).json({ error: 'An internal server error occurred while retrieving submissions.' });
  }
}

/**
 * Processes complete Stage 1 & Stage 2 form submission.
 * Saves details to local PostgreSQL, uploads CV, and synchronizes to Zoho Recruit.
 * Guarantees rollback of DB record if Zoho synchronization fails.
 * POST /api/submissions
 */
export async function createSubmission(req: AuthenticatedRequest, res: Response) {
  const file = req.file; // Multer CV Upload
  const userId = req.user?.userId;

  if (!userId) {
    // Cleanup file if uploaded
    if (file && fs.existsSync(file.path)) fs.unlinkSync(file.path);
    return res.status(401).json({ error: 'User authenticated context not found.' });
  }

  if (!file) {
    return res.status(400).json({ error: 'Resume/CV upload is mandatory' });
  }

  let dbRecordId: string | null = null;
  const filePath = file.path;

  try {
    // 1. Zod Validate Payload
    const parseResult = CompleteSubmissionSchema.safeParse(req.body);
    if (!parseResult.success) {
      // Cleanup uploaded file immediately
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

      return res.status(400).json({
        error: 'Validation failed',
        details: parseResult.error.flatten().fieldErrors,
      });
    }

    const data = parseResult.data;

    // 2. Write details into PostgreSQL (Part of atomic transaction wrapper)
    const newSubmission = await prisma.candidateSubmission.create({
      data: {
        userId,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        street: data.street,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        country: data.country,
        dateOfBirth: data.dateOfBirth,
        positionAppliedFor: data.positionAppliedFor,
        resumePath: file.path,
        resumeFilename: file.originalname,
        linkedInProfile: data.linkedInProfile,
        educationLevel: data.educationLevel,
        yearsOfExperience: data.yearsOfExperience,
        skills: data.skills,
        previousEmployer: data.previousEmployer,
        currentJobTitle: data.currentJobTitle,
        noticePeriod: data.noticePeriod,
        expectedSalary: data.expectedSalary,
        availabilityForInterview: data.availabilityForInterview,
        preferredLocation: data.preferredLocation,
        coverLetter: data.coverLetter,
        sourceOfApplication: data.sourceOfApplication,
      },
    });

    dbRecordId = newSubmission.id;

    // 3. Synchronize with Zoho Recruit Candidates module
    const zohoCandidateId = await ZohoRecruitService.syncCandidate(
      {
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        phone: data.phone,
        street: data.street,
        city: data.city,
        state: data.state,
        zipCode: data.zipCode,
        country: data.country,
        dateOfBirth: data.dateOfBirth,
        positionAppliedFor: data.positionAppliedFor,
        linkedInProfile: data.linkedInProfile,
        educationLevel: data.educationLevel,
        yearsOfExperience: data.yearsOfExperience,
        skills: data.skills,
        previousEmployer: data.previousEmployer,
        currentJobTitle: data.currentJobTitle,
        noticePeriod: data.noticePeriod,
        expectedSalary: data.expectedSalary ? Number(data.expectedSalary) : null,
        availabilityForInterview: data.availabilityForInterview,
        preferredLocation: data.preferredLocation,
        coverLetter: data.coverLetter,
        sourceOfApplication: data.sourceOfApplication,
      },
      filePath,
      file.originalname
    );

    // 4. Update the DB submission with Zoho Candidate ID mapping
    const finalSubmission = await prisma.candidateSubmission.update({
      where: { id: dbRecordId },
      data: { zohoCandidateId },
    });

    return res.status(201).json({
      message: 'Application submitted and synced successfully',
      data: finalSubmission,
    });
  } catch (error: any) {
    console.error('[Create Submission Sync Error]:', error);

    // 5. ROLLBACK GUARANTEE (Option A): If DB saved but Zoho sync failed, delete DB record
    if (dbRecordId) {
      console.log(`[Rollback]: Zoho Sync failed for Candidate. Deleting DB submission record ID: ${dbRecordId}`);
      try {
        await prisma.candidateSubmission.delete({
          where: { id: dbRecordId },
        });
      } catch (dbDeleteError) {
        console.error('[Rollback Critical Error]: Failed to delete submission record during rollback:', dbDeleteError);
      }
    }

    // Cleanup local CV file to avoid orphaned server temp uploads
    if (fs.existsSync(filePath)) {
      console.log(`[Rollback]: Deleting temporary file upload: "${filePath}"`);
      fs.unlinkSync(filePath);
    }

    return res.status(500).json({
      error: `Application submission and Zoho synchronization failed: ${error.message || error}`,
    });
  }
}
