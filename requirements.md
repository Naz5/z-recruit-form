# Product Requirements Document (PRD)

## Feature: Zoho Recruit Candidate Application Form

**Summary:** A secure, two-stage candidate job application portal integrated with a local PostgreSQL database and Zoho Recruit API, featuring a premium dashboard for form submissions and history.

**Scope:** Full-stack (Node.js Backend & Vue.js Frontend)

---

## 1. Authentication & Security

### 1.1 Candidate Authentication
- System must protect the application dashboard behind a secure Login gate.
- Candidate must login using registered credentials (email and password).
- System must not expose a public registration/sign-up page to candidates.
- System must persist the authenticated session using a secure JSON Web Token (JWT) stored in the browser's local storage.
- System must automatically validate the JWT on page load and on all subsequent API requests.
- System must redirect unauthenticated users to the Login page if they attempt to access protected routes.

---

## 2. Dashboard Navigation & Layout

### 2.1 Side Navigation (Tabs)
- Interface must display a persistent navigation pane on the left side of the screen.
- Navigation pane must contain two tabs:
  1. **Application Form** (Active Form workspace)
  2. **Submitted Forms** (History workspace)
- Main workspace panel must be centered on the screen next to the navigation pane.

### 2.2 Unsaved Progress Protection
- System must track if the "Application Form" is dirty (contains any user-modified input field).
- If the candidate clicks the "Submitted Forms" tab or attempts to log out while the form is dirty, the system must trigger a confirmation modal.
- Confirmation modal must warn the user that switching tabs will discard their current in-memory progress.
- Modal must provide two options:
  - **Confirm**: Discard progress and navigate to the selected tab.
  - **Cancel**: Close the modal and remain on the active form with all inputs intact.

---

## 3. Application Form (Multi-Stage Flow)

### 3.1 Form Layout & Navigation
- System must display a visual progress stepper at the top of the form area representing two distinct phases: **Stage 1 (Personal Details)** and **Stage 2 (Professional Details & Submission)**.
- Candidates must navigate the stepper exclusively using explicit action buttons:
  - **Next Step** (Stage 1 to Stage 2)
  - **Previous Step** (Stage 2 to Stage 1)
- Switching back to Stage 1 using the "Previous Step" button must preserve all entered inputs in Stage 2.
- Stepper headers must be non-clickable to prevent accidental navigation before validation.

### 3.2 Stage 1 Requirements (Personal Details)
- System must collect the following fields:
  - **First Name** (Single-line text) - *Mandatory*
  - **Last Name** (Single-line text) - *Mandatory*
  - **Email Address** (Email text) - *Mandatory*
  - **Phone Number** (Phone-formatted text) - *Mandatory*
  - **Current Address** (Multi-line text) - *Optional*
  - **Date of Birth** (Date picker) - *Mandatory*
  - **Position Applied For** (Single-select Dropdown) - *Mandatory*
    - Options: `Software Engineer`, `Data Analyst`, `Project Manager`, `QA Engineer`, `UX Designer`
  - **Resume/CV Upload** (File Upload) - *Mandatory*
    - Allowed file formats: `.pdf`, `.doc`, `.docx`
    - Maximum file size: `10MB`
  - **LinkedIn Profile** (URL text) - *Optional*

### 3.3 Stage 2 Requirements (Professional Details)
- System must collect the following fields:
  - **Education Level** (Single-select Dropdown) - *Mandatory*
    - Options: `High School`, `Associate's Degree`, `Bachelor's Degree`, `Master's Degree`, `Doctorate`
  - **Years of Experience** (Positive integer field) - *Optional*
  - **Skills** (Multi-select dropdown) - *Optional*
    - Available options must dynamically filter based on the **Position Applied For** selected in Stage 1:
      - *Software Engineer*: JavaScript, Python, SQL, Java, C#, React, Node.js, AWS, Docker, Kubernetes
      - *Data Analyst*: SQL, Python, R, Excel, Tableau, PowerBI, SAS, MATLAB
      - *Project Manager*: Agile, Scrum, Project Planning, Risk Management, Budgeting
      - *QA Engineer*: Test Automation, Selenium, JIRA, TestRail, Performance Testing
      - *UX Designer*: Sketch, Figma, Adobe XD, User Research, Prototyping, Wireframing
  - **Previous Employer** (Single-line text) - *Optional*
  - **Current Job Title** (Single-line text) - *Optional*
  - **Notice Period** (Single-select Dropdown) - *Optional*
    - Options: `Immediate`, `1 Week`, `2 Weeks`, `1 Month`, `More than 1 Month`
  - **Expected Salary** (Positive decimal number) - *Optional*
  - **Availability for Interview** (Date-Time picker) - *Optional*
  - **Preferred Location** (Single-select Dropdown) - *Optional*
    - Options: `New York`, `San Francisco`, `Chicago`, `Austin`, `Remote`
  - **Cover Letter** (Multi-line text) - *Optional*
  - **Source of Application** (Single-select Dropdown) - *Mandatory*
    - Options: `Company Website`, `LinkedIn`, `Job Board`, `Referral`, `Other`

---

## 4. Input Validation & Error States

### 4.1 Schema Validation (Zod)
- Frontend must run comprehensive Zod validation only when the user triggers a submission-oriented event:
  - **Next Step** button: Validates Stage 1 fields.
  - **Submit** button: Validates all Stage 1 and Stage 2 fields.
- System must display validation errors directly underneath their corresponding input fields in red text.
- Backend must independently run identical Zod schema validation on form payloads before database or API processing.

---

## 5. Integration, Sync, and Transaction Rollbacks

### 5.1 Submission Processing & Loader
- Upon clicking **Submit**, system must display a full-screen, blurred glass overlay loader with the text: *"Submitting your application and syncing with Zoho Recruit..."* to block duplicate interactions.

### 5.2 Atomic Operations & API Failures (Option A)
- System must treat the database save (PostgreSQL) and the Zoho Recruit API candidate creation + file upload as an atomic unit:
  1. The backend inserts candidate details into the local PostgreSQL database.
  2. The backend uploads the Resume/CV attachment and syncs the candidate module to Zoho Recruit.
- If the Zoho Recruit API call fails or the database save fails:
  - System must roll back all database operations.
  - System must not persist any incomplete records.
  - System must display an error snackbar to the candidate.
  - System must keep the candidate on the form with all input values preserved so they can re-attempt submission.

### 5.3 Developer Mock Mode
- System must support a `MOCK_ZOHO=true` environment variable in the backend.
- When enabled, the backend will skip actual Zoho OAuth/API requests, log the candidate payload to the stdout console, and immediately return a successful Zoho integration response.

---

## 6. Feedback & Notifications

### 6.1 Toast Notifications (Snackbars)
- System must utilize standard snackbars for user notifications.
- **Success Messages** (e.g., *"Application submitted successfully!"*):
  - Must automatically dismiss after 4 seconds.
- **Error Messages** (e.g., *"Database connection failed. Please try again."* or auth errors):
  - Must remain visible on the screen until manually dismissed by the candidate.

### 6.2 Success Navigation Flow
- Upon a successful complete submission (DB saved + Zoho Synced):
  1. Trigger the success toast notification.
  2. Reset all form inputs in-memory.
  3. Automatically switch active tab navigation to **Submitted Forms**.

---

## 7. Submission History Tab

### 7.1 Submitted Forms Table
- Submissions tab must load and display a clean, paginated table of previously submitted applications.
- Table columns must display:
  - **Position Applied For**
  - **Submission Date**
  - **Zoho Sync Status** (Success/Sync Status)
  - **Candidate Contact Email**

### 7.2 Empty State
- If the logged-in candidate has no prior submissions, the workspace must display a friendly empty state panel prompting them to submit their first application.

---

## Acceptance Criteria

### Authentication
- [ ] Candidate cannot view the application dashboard or submission history without being logged in.
- [ ] Page refreshes do not force logged-in candidates to re-authenticate if the JWT is still valid.
- [ ] Candidates cannot sign up/register via the interface.

### Layout & Usability
- [ ] Sidebar tabs are aligned to the left; workspaces are centered.
- [ ] Modifying any field in Stage 1 or Stage 2 and clicking the "Submitted Forms" tab triggers a warning dialog.
- [ ] Confirming the warning dialog clears the form and navigates to the list; canceling leaves inputs intact.

### Multi-Stage Form
- [ ] Stepper header is visual-only and cannot be clicked to skip validation.
- [ ] Clicking "Next Step" successfully triggers validation for Stage 1. If any mandatory field is empty or format is invalid, errors appear and navigation is blocked.
- [ ] Clicking "Previous Step" returns to Stage 1 and preserves Stage 2 values.
- [ ] The "Skills" dropdown dynamically changes its options based on the chosen Position in Stage 1.
- [ ] Attempting to upload a non-matching resume extension (.png, .zip) or >10MB file triggers a validation error.

### Submission and Synchronization
- [ ] Clicking "Submit" triggers full-screen blur loader.
- [ ] In standard mode, a complete submission is synced to Zoho Recruit Candidate module and files saved in Attachments.
- [ ] In `MOCK_ZOHO=true` mode, form submits successfully to PostgreSQL, logs the output, and transitions correctly without connecting to live Zoho APIs.
- [ ] On sync failure, database entry is rolled back, the user remains on Stage 2 with all filled inputs intact, and an error message is shown.
- [ ] On sync success, the form resets, success toast displays, and the dashboard transitions to the "Submitted Forms" tab showing the new record.

### Submission History
- [ ] "Submitted Forms" tab lists all previous entries with Position, Submission Date, Zoho Sync Status, and Email.
- [ ] Pagination operates correctly for multiple form submissions.
- [ ] New candidate login displays a designed empty-state container instead of a blank table.
