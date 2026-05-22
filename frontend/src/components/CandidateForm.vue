<template>
  <v-card class="glass-card pa-6 pa-md-8 mx-auto" width="100%" max-width="840" variant="flat">
    <!-- Stepper Progress Header -->
    <div class="stepper-header-container mb-8">
      <div class="stepper-step" :class="{ active: currentStep >= 1 }">
        <v-avatar size="36" :color="currentStep >= 1 ? 'primary' : 'surface-variant'" class="font-weight-bold text-white mr-3">
          1
        </v-avatar>
        <div class="d-none d-sm-block">
          <span class="d-block text-body-2 font-weight-bold text-white">Stage 1</span>
          <span class="d-block text-caption text-grey">Personal Details</span>
        </div>
      </div>
      <div class="stepper-line" :class="{ active: currentStep >= 2 }"></div>
      <div class="stepper-step" :class="{ active: currentStep >= 2 }">
        <v-avatar size="36" :color="currentStep >= 2 ? 'primary' : 'surface-variant'" class="font-weight-bold text-white mr-3">
          2
        </v-avatar>
        <div class="d-none d-sm-block">
          <span class="d-block text-body-2 font-weight-bold" :class="currentStep >= 2 ? 'text-white' : 'text-grey'">Stage 2</span>
          <span class="d-block text-caption text-grey">Professional Info</span>
        </div>
      </div>
    </div>

    <!-- Error Alerts -->
    <v-alert
      v-if="submissionsStore.submitError"
      type="error"
      variant="tonal"
      closable
      density="compact"
      class="mb-6 rounded-lg"
    >
      {{ submissionsStore.submitError }}
    </v-alert>

    <v-form @submit.prevent>
      <!-- ======================================= -->
      <!-- STAGE 1: PERSONAL DETAILS -->
      <!-- ======================================= -->
      <div v-show="currentStep === 1">
        <h2 class="text-h5 font-weight-bold text-white mb-6">Personal Details</h2>
        <v-row>
          <!-- First Name -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.firstName"
              label="First Name *"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.firstName"
            ></v-text-field>
          </v-col>

          <!-- Last Name -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.lastName"
              label="Last Name *"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.lastName"
            ></v-text-field>
          </v-col>

          <!-- Email -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.email"
              label="Email Address *"
              type="email"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.email"
            ></v-text-field>
          </v-col>

          <!-- Phone -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.phone"
              label="Phone Number *"
              type="tel"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.phone"
            ></v-text-field>
          </v-col>

          <!-- Date of Birth -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.dateOfBirth"
              label="Date of Birth *"
              type="date"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.dateOfBirth"
            ></v-text-field>
          </v-col>

          <!-- Position Applied For -->
          <v-col cols="12" sm="6">
            <v-select
              v-model="form.positionAppliedFor"
              label="Position Applied For *"
              :items="positionsList"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.positionAppliedFor"
              @update:model-value="handlePositionChange"
            ></v-select>
          </v-col>

          <!-- LinkedIn Profile -->
          <v-col cols="12">
            <v-text-field
              v-model="form.linkedInProfile"
              label="LinkedIn Profile URL"
              placeholder="https://linkedin.com/in/username"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.linkedInProfile"
            ></v-text-field>
          </v-col>

          <!-- Street Address -->
          <v-col cols="12">
            <v-text-field
              v-model="form.street"
              label="Street Address"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.street"
            ></v-text-field>
          </v-col>

          <!-- City & State -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.city"
              label="City"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.city"
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.state"
              label="State / Province / Region"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.state"
            ></v-text-field>
          </v-col>

          <!-- Zip Code & Country -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.zipCode"
              label="Zip / Postal Code"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.zipCode"
            ></v-text-field>
          </v-col>

          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.country"
              label="Country"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.country"
            ></v-text-field>
          </v-col>

          <!-- Resume/CV File Upload -->
          <v-col cols="12">
            <v-file-input
              label="Upload Resume/CV * (.pdf, .doc, .docx | Max 10MB)"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              prepend-icon=""
              prepend-inner-icon="mdi-paperclip"
              accept=".pdf,.doc,.docx"
              :error-messages="errors.resume"
              @update:model-value="handleFileUpload"
            ></v-file-input>
            <div v-if="selectedFileName" class="text-caption text-indigo mt-1 d-flex align-center">
              <v-icon size="14" class="mr-1">mdi-check-circle-outline</v-icon>
              Selected file: {{ selectedFileName }}
            </div>
          </v-col>
        </v-row>

        <div class="d-flex justify-end mt-8">
          <v-btn
            color="primary"
            size="large"
            class="px-8 rounded-lg font-weight-bold"
            @click="goToStage2"
          >
            Next Step
            <v-icon end>mdi-arrow-right</v-icon>
          </v-btn>
        </div>
      </div>

      <!-- ======================================= -->
      <!-- STAGE 2: PROFESSIONAL DETAILS -->
      <!-- ======================================= -->
      <div v-show="currentStep === 2">
        <h2 class="text-h5 font-weight-bold text-white mb-6">Professional Details & Submission</h2>
        <v-row>
          <!-- Education Level -->
          <v-col cols="12" sm="6">
            <v-select
              v-model="form.educationLevel"
              label="Education Level *"
              :items="educationList"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.educationLevel"
            ></v-select>
          </v-col>

          <!-- Years of Experience -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.yearsOfExperience"
              label="Years of Experience"
              type="number"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.yearsOfExperience"
            ></v-text-field>
          </v-col>

          <!-- Dynamic Skills Multi Select -->
          <v-col cols="12">
            <v-select
              v-model="form.skills"
              label="Relevant Skills"
              :items="availableSkills"
              chips
              multiple
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.skills"
              hint="Skills list filters automatically based on selected position"
              persistent-hint
            ></v-select>
          </v-col>

          <!-- Previous Employer -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.previousEmployer"
              label="Previous Employer"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.previousEmployer"
            ></v-text-field>
          </v-col>

          <!-- Current Job Title -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.currentJobTitle"
              label="Current Job Title"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.currentJobTitle"
            ></v-text-field>
          </v-col>

          <!-- Notice Period -->
          <v-col cols="12" sm="6">
            <v-select
              v-model="form.noticePeriod"
              label="Notice Period"
              :items="noticeList"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.noticePeriod"
            ></v-select>
          </v-col>

          <!-- Expected Salary -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.expectedSalary"
              label="Expected Salary"
              type="number"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.expectedSalary"
            ></v-text-field>
          </v-col>

          <!-- Preferred Location -->
          <v-col cols="12" sm="6">
            <v-select
              v-model="form.preferredLocation"
              label="Preferred Location"
              :items="locationList"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.preferredLocation"
            ></v-select>
          </v-col>

          <!-- Availability for Interview -->
          <v-col cols="12" sm="6">
            <v-text-field
              v-model="form.availabilityForInterview"
              label="Availability for Interview (Date & Time)"
              type="datetime-local"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.availabilityForInterview"
            ></v-text-field>
          </v-col>

          <!-- Source of Application -->
          <v-col cols="12">
            <v-select
              v-model="form.sourceOfApplication"
              label="Source of Application *"
              :items="sourceList"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.sourceOfApplication"
            ></v-select>
          </v-col>

          <!-- Cover Letter -->
          <v-col cols="12">
            <v-textarea
              v-model="form.coverLetter"
              label="Cover Letter"
              rows="4"
              variant="outlined"
              color="primary"
              class="glass-input"
              density="comfortable"
              :error-messages="errors.coverLetter"
            ></v-textarea>
          </v-col>
        </v-row>

        <div class="d-flex justify-space-between mt-8">
          <v-btn
            variant="outlined"
            color="primary"
            size="large"
            class="px-8 rounded-lg font-weight-bold"
            @click="currentStep = 1"
          >
            <v-icon start>mdi-arrow-left</v-icon>
            Back
          </v-btn>

          <v-btn
            color="success"
            size="large"
            class="px-8 rounded-lg font-weight-bold"
            @click="handleFormSubmit"
          >
            Submit Application
            <v-icon end>mdi-send-outline</v-icon>
          </v-btn>
        </div>
      </div>
    </v-form>

    <!-- Success Toast Notification -->
    <v-snackbar
      v-model="successSnackbar"
      color="success"
      timeout="4000"
      class="rounded-lg font-weight-bold"
    >
      Application submitted successfully! Sync completed.
    </v-snackbar>

    <!-- Full-Screen Glass Overlay Loader -->
    <v-overlay
      v-model="submissionsStore.submitting"
      class="align-center justify-center blurred-overlay"
      persistent
    >
      <v-card class="glass-card pa-8 text-center d-flex flex-column align-center justify-center loader-card" width="340">
        <v-progress-circular
          color="primary"
          indeterminate
          size="64"
          width="5"
          class="mb-4"
        ></v-progress-circular>
        <h3 class="text-h6 font-weight-bold text-white mb-2">Syncing Zoho Recruit</h3>
        <p class="text-caption text-grey">Saving application data and uploading CV attachments...</p>
      </v-card>
    </v-overlay>
  </v-card>
</template>

<script setup lang="ts">
import { ref, computed, reactive } from 'vue';
import { useSubmissionsStore } from '../store/submissions';
import { Stage1Schema, CompleteSubmissionSchema } from '../schemas/validation';

const emit = defineEmits(['submit-success']);
const submissionsStore = useSubmissionsStore();

const currentStep = ref(1);
const successSnackbar = ref(false);
const selectedFile = ref<File | null>(null);
const selectedFileName = ref('');

// Dynamic Lists for Dropdowns
const positionsList = ['Software Engineer', 'Data Analyst', 'Project Manager', 'QA Engineer', 'UX Designer'];
const educationList = ["High School", "Associate's Degree", "Bachelor's Degree", "Master's Degree", "Doctorate"];
const noticeList = ['Immediate', '1 Week', '2 Weeks', '1 Month', 'More than 1 Month'];
const locationList = ['New York', 'San Francisco', 'Chicago', 'Austin', 'Remote'];
const sourceList = ['Company Website', 'LinkedIn', 'Job Board', 'Referral', 'Other'];

// Skills Map mapping exactly to standard specifications
const skillsMap: Record<string, string[]> = {
  'Software Engineer': ['JavaScript', 'Python', 'SQL', 'Java', 'C#', 'React', 'Node.js', 'AWS', 'Docker', 'Kubernetes'],
  'Data Analyst': ['SQL', 'Python', 'R', 'Excel', 'Tableau', 'PowerBI', 'SAS', 'MATLAB'],
  'Project Manager': ['Agile', 'Scrum', 'Project Planning', 'Risk Management', 'Budgeting'],
  'QA Engineer': ['Test Automation', 'Selenium', 'JIRA', 'TestRail', 'Performance Testing'],
  'UX Designer': ['Sketch', 'Figma', 'Adobe XD', 'User Research', 'Prototyping', 'Wireframing'],
};

// Application Form State
const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  zipCode: '',
  country: '',
  dateOfBirth: '',
  positionAppliedFor: 'Software Engineer',
  linkedInProfile: '',
  educationLevel: "Bachelor's Degree",
  yearsOfExperience: '' as any,
  skills: [] as string[],
  previousEmployer: '',
  currentJobTitle: '',
  noticePeriod: 'Immediate',
  expectedSalary: '' as any,
  preferredLocation: 'Remote',
  availabilityForInterview: '',
  sourceOfApplication: 'LinkedIn',
  coverLetter: '',
});

// Validation Error State
const errors = reactive<Record<string, string>>({});

// Compute Available Skills dynamically based on selected position
const availableSkills = computed(() => {
  return skillsMap[form.positionAppliedFor] || [];
});

// Clear skills selection if position changes
function handlePositionChange() {
  form.skills = [];
}

// Handle CV Upload file validation
function handleFileUpload(files: any) {
  errors.resume = '';
  const file = Array.isArray(files) ? files[0] : files;
  if (!file) {
    selectedFile.value = null;
    selectedFileName.value = '';
    return;
  }

  // Enforce frontend size limit (10MB)
  if (file.size > 10 * 1024 * 1024) {
    errors.resume = 'Resume CV file exceeds the 10MB size limit.';
    selectedFile.value = null;
    selectedFileName.value = '';
    return;
  }

  // Enforce frontend formats
  const allowedExtensions = ['.pdf', '.doc', '.docx'];
  const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
  if (!allowedExtensions.includes(ext)) {
    errors.resume = 'Invalid format. Only .pdf, .doc, and .docx files are supported.';
    selectedFile.value = null;
    selectedFileName.value = '';
    return;
  }

  selectedFile.value = file;
  selectedFileName.value = file.name;
}

// Check dirty status (if any user changes have occurred)
const isDirty = computed(() => {
  return (
    form.firstName !== '' ||
    form.lastName !== '' ||
    form.email !== '' ||
    form.phone !== '' ||
    form.street !== '' ||
    form.city !== '' ||
    form.state !== '' ||
    form.zipCode !== '' ||
    form.country !== '' ||
    form.dateOfBirth !== '' ||
    form.linkedInProfile !== '' ||
    selectedFile.value !== null ||
    form.previousEmployer !== '' ||
    form.currentJobTitle !== '' ||
    form.coverLetter !== ''
  );
});

// Client-Side Zod Validation for Stage 1
function validateStage1(): boolean {
  Object.keys(errors).forEach((key) => delete errors[key]);

  // Stage 1 Zod check
  const parseResult = Stage1Schema.safeParse({
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    phone: form.phone,
    street: form.street || null,
    city: form.city || null,
    state: form.state || null,
    zipCode: form.zipCode || null,
    country: form.country || null,
    dateOfBirth: form.dateOfBirth,
    positionAppliedFor: form.positionAppliedFor,
    linkedInProfile: form.linkedInProfile || null,
  });

  if (!parseResult.success) {
    const fieldErrors = parseResult.error.flatten().fieldErrors;
    Object.keys(fieldErrors).forEach((key) => {
      errors[key] = (fieldErrors as any)[key]?.[0] || 'Invalid field data';
    });
  }

  if (!selectedFile.value) {
    errors.resume = 'Resume/CV upload is required.';
  }

  return Object.keys(errors).length === 0;
}

// Client-Side Zod Validation for Complete Form
function validateCompleteForm(): boolean {
  Object.keys(errors).forEach((key) => delete errors[key]);

  const rawPayload = {
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    phone: form.phone,
    street: form.street || null,
    city: form.city || null,
    state: form.state || null,
    zipCode: form.zipCode || null,
    country: form.country || null,
    dateOfBirth: form.dateOfBirth,
    positionAppliedFor: form.positionAppliedFor,
    linkedInProfile: form.linkedInProfile || null,
    educationLevel: form.educationLevel,
    yearsOfExperience: form.yearsOfExperience || null,
    skills: form.skills,
    previousEmployer: form.previousEmployer || null,
    currentJobTitle: form.currentJobTitle || null,
    noticePeriod: form.noticePeriod || null,
    expectedSalary: form.expectedSalary || null,
    preferredLocation: form.preferredLocation || null,
    availabilityForInterview: form.availabilityForInterview || null,
    sourceOfApplication: form.sourceOfApplication,
    coverLetter: form.coverLetter || null,
  };

  const parseResult = CompleteSubmissionSchema.safeParse(rawPayload);

  if (!parseResult.success) {
    const fieldErrors = parseResult.error.flatten().fieldErrors;
    Object.keys(fieldErrors).forEach((key) => {
      errors[key] = (fieldErrors as any)[key]?.[0] || 'Invalid field data';
    });
  }

  if (!selectedFile.value) {
    errors.resume = 'Resume/CV upload is required.';
  }

  return Object.keys(errors).length === 0;
}

function goToStage2() {
  if (validateStage1()) {
    currentStep.value = 2;
  }
}

async function handleFormSubmit() {
  if (!validateCompleteForm()) {
    return;
  }

  // Construct FormData
  const formData = new FormData();
  if (selectedFile.value) {
    formData.append('resume', selectedFile.value);
  }

  // Stage 1
  formData.append('firstName', form.firstName);
  formData.append('lastName', form.lastName);
  formData.append('email', form.email);
  formData.append('phone', form.phone);
  formData.append('street', form.street);
  formData.append('city', form.city);
  formData.append('state', form.state);
  formData.append('zipCode', form.zipCode);
  formData.append('country', form.country);
  formData.append('dateOfBirth', form.dateOfBirth);
  formData.append('positionAppliedFor', form.positionAppliedFor);
  formData.append('linkedInProfile', form.linkedInProfile);

  // Stage 2
  formData.append('educationLevel', form.educationLevel);
  formData.append('yearsOfExperience', form.yearsOfExperience);
  formData.append('skills', JSON.stringify(form.skills)); // Sent as JSON array string
  formData.append('previousEmployer', form.previousEmployer);
  formData.append('currentJobTitle', form.currentJobTitle);
  formData.append('noticePeriod', form.noticePeriod);
  formData.append('expectedSalary', form.expectedSalary);
  formData.append('preferredLocation', form.preferredLocation);
  formData.append('availabilityForInterview', form.availabilityForInterview);
  formData.append('coverLetter', form.coverLetter);
  formData.append('sourceOfApplication', form.sourceOfApplication);

  const success = await submissionsStore.submitApplication(formData);

  if (success) {
    successSnackbar.value = true;
    resetForm();
    emit('submit-success');
  }
}

// Reset form values back to blank/defaults
function resetForm() {
  form.firstName = '';
  form.lastName = '';
  form.email = '';
  form.phone = '';
  form.street = '';
  form.city = '';
  form.state = '';
  form.zipCode = '';
  form.country = '';
  form.dateOfBirth = '';
  form.positionAppliedFor = 'Software Engineer';
  form.linkedInProfile = '';
  form.educationLevel = "Bachelor's Degree";
  form.yearsOfExperience = '';
  form.skills = [];
  form.previousEmployer = '';
  form.currentJobTitle = '';
  form.noticePeriod = 'Immediate';
  form.expectedSalary = '';
  form.preferredLocation = 'Remote';
  form.availabilityForInterview = '';
  form.sourceOfApplication = 'LinkedIn';
  form.coverLetter = '';

  selectedFile.value = null;
  selectedFileName.value = '';
  currentStep.value = 1;
  Object.keys(errors).forEach((key) => delete errors[key]);
}

// Expose internal properties/methods to parent components
defineExpose({
  isDirty,
  resetForm,
});
</script>

<script lang="ts">
// Explicit TS types for template binding ref
export interface CandidateFormInstance {
  isDirty: boolean;
  resetForm: () => void;
}
</script>

<style scoped>
.stepper-header-container {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.stepper-step {
  display: flex;
  align-items: center;
  transition: all 0.3s ease;
}

.stepper-step.active span {
  transition: all 0.3s ease;
}

.stepper-line {
  flex-grow: 1;
  height: 2px;
  background: rgba(255, 255, 255, 0.08);
  margin: 0 20px;
  position: relative;
  transition: all 0.4s ease;
}

.stepper-line.active {
  background: var(--v-primary-base, #6366f1);
}

.blurred-overlay {
  backdrop-filter: blur(8px) saturate(100%);
  -webkit-backdrop-filter: blur(8px) saturate(100%);
}

.loader-card {
  border: 1px solid rgba(255, 255, 255, 0.08);
}
</style>
