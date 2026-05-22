import * as fs from 'fs';
import * as path from 'path';

interface ZohoCandidatePayload {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  street?: string | null;
  city?: string | null;
  state?: string | null;
  zipCode?: string | null;
  country?: string | null;
  dateOfBirth: Date;
  positionAppliedFor: string;
  linkedInProfile?: string | null;
  educationLevel: string;
  yearsOfExperience?: number | null;
  skills?: string[];
  previousEmployer?: string | null;
  currentJobTitle?: string | null;
  noticePeriod?: string | null;
  expectedSalary?: number | null;
  availabilityForInterview?: Date | null;
  preferredLocation?: string | null;
  coverLetter?: string | null;
  sourceOfApplication: string;
}

export class ZohoRecruitService {
  private static accessToken: string | null = null;
  private static tokenExpiresAt: number = 0; // Epoch ms

  /**
   * Refreshes the Zoho OAuth 2.0 access token using configured Client Credentials and Refresh Token.
   * Caches the token in-memory to prevent redundant accounts endpoint requests.
   */
  private static async getAccessToken(): Promise<string> {
    const isMock = process.env.MOCK_ZOHO === 'true';
    if (isMock) return 'mock_access_token_12345';

    const now = Date.now();
    // If we have a cached token that is valid for at least another 2 minutes, return it
    if (this.accessToken && this.tokenExpiresAt > now + 120000) {
      return this.accessToken;
    }

    const clientId = process.env.ZOHO_CLIENT_ID;
    const clientSecret = process.env.ZOHO_CLIENT_SECRET;
    const refreshToken = process.env.ZOHO_REFRESH_TOKEN;

    if (!clientId || !clientSecret || !refreshToken) {
      throw new Error(
        'Missing Zoho OAuth Credentials in backend environment configuration (CLIENT_ID, CLIENT_SECRET, REFRESH_TOKEN).'
      );
    }

    console.log('[Zoho Sync]: Requesting fresh Zoho OAuth Access Token...');

    // Fetch from Zoho Accounts endpoint, dynamically matching the regional datacenter domain
    const zohoDomain = process.env.ZOHO_API_DOMAIN || 'https://recruit.zoho.eu';
    const accountsDomain = zohoDomain.replace('recruit.', 'accounts.');
    const url = `${accountsDomain}/oauth/v2/token`;
    const params = new URLSearchParams({
      refresh_token: refreshToken,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'refresh_token',
    });

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Failed to refresh Zoho access token: HTTP ${response.status} - ${errorText}`);
    }

    const data = (await response.json()) as {
      access_token?: string;
      expires_in?: number; // In seconds
      error?: string;
    };

    if (data.error || !data.access_token) {
      throw new Error(`Zoho token authorization rejected: ${data.error || 'No token returned'}`);
    }

    this.accessToken = data.access_token;
    this.tokenExpiresAt = Date.now() + (data.expires_in || 3600) * 1000;

    console.log('[Zoho Sync]: Zoho OAuth Access Token successfully generated and cached.');
    return this.accessToken;
  }

  /**
   * Formats a JS Date object into a Zoho-compliant ISO 8601 date-time string without milliseconds:
   * e.g. yyyy-MM-ddTHH:mm:ss±HH:mm
   */
  private static formatZohoDateTime(date: Date): string {
    const isoString = date.toISOString(); // Always 'YYYY-MM-DDTHH:mm:ss.sssZ'
    return isoString.split('.')[0] + '+00:00';
  }

  /**
   * Pushes candidate profile details and uploads resume attachment to Zoho Recruit module.
   * If MOCK_ZOHO=true, mocks a successful integration.
   */
  public static async syncCandidate(
    candidate: ZohoCandidatePayload,
    resumeFilePath: string,
    resumeOriginalName: string
  ): Promise<string> {
    const isMock = process.env.MOCK_ZOHO === 'true';

    if (isMock) {
      console.log('=============== [ZOHO MOCK MODE ACTIVATED] ===============');
      console.log('MOCKING synchronization of candidate details to Zoho Recruit Candidates Module:');
      console.log(JSON.stringify(candidate, null, 2));
      console.log(`MOCKING file attachment upload for CV: "${resumeOriginalName}" (Path: ${resumeFilePath})`);
      console.log('==========================================================');

      // Return a simulated Zoho Candidate ID
      return `mock_zoho_cand_${Math.floor(100000000 + Math.random() * 900000000)}`;
    }

    const accessToken = await this.getAccessToken();
    const zohoDomain = process.env.ZOHO_API_DOMAIN || 'https://recruit.zoho.eu';

    // 1. Create Candidate Profile in Zoho Recruit Candidates Module
    console.log(`[Zoho Sync]: Sending Candidate record for ${candidate.firstName} ${candidate.lastName} to Zoho Candidates...`);

    const formattedDob = candidate.dateOfBirth.toISOString().split('T')[0]; // Zoho expects YYYY-MM-DD
    const skillsList = candidate.skills ? candidate.skills.join(', ') : '';

    const candidateData: Record<string, any> = {
      First_Name: candidate.firstName,
      Last_Name: candidate.lastName,
      Email: candidate.email,
      Phone: candidate.phone,
      Street: candidate.street || '',
      City: candidate.city || '',
      State: candidate.state || '',
      Zip_Code: candidate.zipCode || '',
      Country: candidate.country || '',
      Date_of_Birth: formattedDob,
      Position_Applied_For: candidate.positionAppliedFor,
      LinkedIn__s: candidate.linkedInProfile || '',
      Education_Level: candidate.educationLevel,
      Experience_in_Years: candidate.yearsOfExperience || 0,
      Skill_Set: skillsList, // Standard field for skills in Zoho Recruit
      Previous_Employer: candidate.previousEmployer || '',
      Current_Job_Title: candidate.currentJobTitle || '',
      Notice_Period: candidate.noticePeriod || '',
      Expected_Salary: candidate.expectedSalary || 0,
      Availability_for_Interview: candidate.availabilityForInterview
        ? ZohoRecruitService.formatZohoDateTime(candidate.availabilityForInterview)
        : null,
      Preferred_Location: candidate.preferredLocation || '',
      Candidate_Cover_Letter: candidate.coverLetter || '',
      source_Of_Application: candidate.sourceOfApplication,
    };

    const payload = {
      data: [candidateData],
    };

    const candidateUrl = `${zohoDomain}/recruit/v2/Candidates`;
    const createResponse = await fetch(candidateUrl, {
      method: 'POST',
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      throw new Error(`Failed to create candidate in Zoho Recruit: HTTP ${createResponse.status} - ${errorText}`);
    }

    const createData = (await createResponse.json()) as {
      data?: Array<{
        code: string;
        message: string;
        status: string;
        details?: { id: string };
      }>;
    };

    const recordResult = createData.data?.[0];
    if (!recordResult || recordResult.status !== 'success' || !recordResult.details?.id) {
      throw new Error(
        `Zoho candidate creation failed: ${recordResult?.message || 'Unknown response schema'}`
      );
    }

    const zohoCandidateId = recordResult.details.id;
    console.log(`[Zoho Sync]: Candidate record created successfully (ID: ${zohoCandidateId}).`);

    // 2. Upload Resume CV File as Attachment to Candidate Profile
    console.log(`[Zoho Sync]: Uploading attachment "${resumeOriginalName}" for Candidate ID ${zohoCandidateId}...`);

    if (!fs.existsSync(resumeFilePath)) {
      throw new Error(`File to upload not found at path: ${resumeFilePath}`);
    }

    const attachmentUrl = `${zohoDomain}/recruit/v2/Candidates/${zohoCandidateId}/Attachments?attachments_category=Resume`;

    // Construct standard multipart request manually or via standard fetch FormData
    const formData = new FormData();
    const fileBuffer = fs.readFileSync(resumeFilePath);
    const blob = new Blob([fileBuffer]);
    formData.append('file', blob, resumeOriginalName);

    const attachmentResponse = await fetch(attachmentUrl, {
      method: 'POST',
      headers: {
        Authorization: `Zoho-oauthtoken ${accessToken}`,
      },
      body: formData,
    });

    if (!attachmentResponse.ok) {
      const errorText = await attachmentResponse.text();
      throw new Error(
        `Failed to upload resume to Zoho Recruit (Candidate ID: ${zohoCandidateId}): HTTP ${attachmentResponse.status} - ${errorText}`
      );
    }

    const attachmentData = (await attachmentResponse.json()) as {
      data?: Array<{
        code: string;
        message: string;
        status: string;
      }>;
    };

    const attachResult = attachmentData.data?.[0];
    if (!attachResult || attachResult.status !== 'success') {
      throw new Error(
        `Zoho attachment upload failed for Candidate ID ${zohoCandidateId}: ${attachResult?.message || 'Unknown schema'}`
      );
    }

    console.log(`[Zoho Sync]: Attachment successfully uploaded to candidate ${zohoCandidateId}. Sync completed.`);
    return zohoCandidateId;
  }
}
