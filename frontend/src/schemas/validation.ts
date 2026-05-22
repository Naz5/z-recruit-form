import { z } from 'zod';

// Login Validation Schema
export const LoginSchema = z.object({
  email: z.string().email('Invalid email address format'),
  password: z.string().min(6, 'Password must be at least 6 characters long'),
});

// Stepper Stage 1 Validation Schema
export const Stage1Schema = z.object({
  firstName: z.string().trim().min(1, 'First Name is required'),
  lastName: z.string().trim().min(1, 'Last Name is required'),
  email: z.string().trim().email('Invalid email address format'),
  phone: z.string().trim().min(1, 'Phone Number is required'),
  street: z.string().trim().optional().nullable(),
  city: z.string().trim().optional().nullable(),
  state: z.string().trim().optional().nullable(),
  zipCode: z.string().trim().optional().nullable(),
  country: z.string().trim().optional().nullable(),
  dateOfBirth: z.preprocess(
    (val) => (typeof val === 'string' && val ? new Date(val) : val),
    z.date({ message: 'Date of Birth is required' })
  ),
  positionAppliedFor: z.enum(
    ['Software Engineer', 'Data Analyst', 'Project Manager', 'QA Engineer', 'UX Designer'] as const,
    { message: 'Please select a valid Position' }
  ),
  linkedInProfile: z
    .string()
    .trim()
    .url('LinkedIn Profile must be a valid URL')
    .or(z.string().length(0))
    .optional()
    .nullable(),
});

// Stepper Stage 2 Validation Schema
export const Stage2Schema = z.object({
  educationLevel: z.enum(
    ["High School", "Associate's Degree", "Bachelor's Degree", "Master's Degree", "Doctorate"] as const,
    { message: 'Please select a valid Education Level' }
  ),
  yearsOfExperience: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? null : Number(val)),
    z.number().int('Years of Experience must be an integer').nonnegative('Years of Experience cannot be negative').nullable()
  ).optional(),
  skills: z.preprocess(
    (val) => {
      if (Array.isArray(val)) return val;
      if (typeof val === 'string') {
        if (!val.trim()) return [];
        try {
          const parsed = JSON.parse(val);
          if (Array.isArray(parsed)) return parsed;
        } catch {
          return val.split(',').map((s) => s.trim()).filter(Boolean);
        }
      }
      return [];
    },
    z.array(z.string())
  ).optional().default([]),
  previousEmployer: z.string().trim().optional().nullable(),
  currentJobTitle: z.string().trim().optional().nullable(),
  noticePeriod: z.enum(
    ['Immediate', '1 Week', '2 Weeks', '1 Month', 'More than 1 Month'] as const,
    { message: 'Please select a valid Notice Period' }
  ).or(z.string().length(0)).optional().nullable(),
  expectedSalary: z.preprocess(
    (val) => (val === '' || val === undefined || val === null ? null : Number(val)),
    z.number().positive('Expected Salary must be a positive number').nullable()
  ).optional(),
  availabilityForInterview: z.preprocess(
    (val) => (typeof val === 'string' && val ? new Date(val) : null),
    z.date().nullable()
  ).optional(),
  preferredLocation: z.enum(
    ['New York', 'San Francisco', 'Chicago', 'Austin', 'Remote'] as const,
    { message: 'Please select a valid Location' }
  ).or(z.string().length(0)).optional().nullable(),
  coverLetter: z.string().trim().optional().nullable(),
  sourceOfApplication: z.enum(
    ['Company Website', 'LinkedIn', 'Job Board', 'Referral', 'Other'] as const,
    { message: 'Please select a valid Source of Application' }
  ),
});

// Full Candidate Form Submission Schema (combining Stage 1 and Stage 2)
export const CompleteSubmissionSchema = Stage1Schema.merge(Stage2Schema);
