# Distance Education Administration & Evaluation System

## Complete System Specification

---

## 1. System Purpose

Build an AI-powered mobile application (React Native) for distance education that enables teachers to create, administer, and grade examinations automatically, while allowing students to take exams and receive instant feedback.

---

## 2. User Roles

### 2.1 Teacher
- Registers and logs in with email/password
- Creates and manages courses
- Uploads lecture materials (PDF, DOCX, PPTX)
- Specifies which pages of materials should be used for exam generation
- Configures and generates AI-powered exams
- Uploads classlists to enroll students
- Reviews AI-generated grades and can override them
- Downloads exams for physical printing
- Publishes exams for online evaluation
- Views class performance reports and analytics

### 2.2 Student
- Receives login PIN automatically via SMS when teacher uploads classlist
- Logs in using student number and PIN
- Views available exams
- Takes online exams within specified time limits
- Submits exams for automatic AI grading
- Views grades, feedback, and detailed reports

### 2.3 System (Automated)
- Parses uploaded lecture materials
- Extracts content from specified page ranges
- Generates exam questions using AI
- Grades submitted exams automatically
- Sends SMS notifications (PINs, exam availability, grades)
- Generates reports and analytics

---

## 3. Core Features

### 3.1 Authentication & Access

**Teacher Authentication:**
- Email and password registration/login
- Password reset via email
- Session management with secure tokens

**Student Authentication:**
- PIN-based login (no registration required)
- Student number + 6-digit PIN
- PIN automatically generated and sent via SMS when teacher uploads classlist
- PIN has configurable expiration (default: 30 days)
- Teacher can regenerate expired PINs

### 3.2 Course Management (Teacher)

**Create Course:**
- Course name
- Course code
- Description (optional)
- Academic year/semester

**Manage Materials:**
- Upload lecture notes (PDF, DOCX, PPTX)
- System parses and extracts text content
- View material page previews
- Delete materials

### 3.3 Student Management (Teacher)

**Classlist Upload:**
- Upload CSV file containing: student_number, phone, name, email (optional)
- System automatically:
  - Creates student accounts (or updates existing)
  - Generates unique 6-digit PINs
  - Sends PINs via SMS to each student's phone
  - Enrolls students in the course
- View upload results (success count, errors)
- View list of enrolled students with PIN status

**Individual Student Management:**
- View student details and exam history
- Regenerate PIN for individual student
- Remove student from course

### 3.4 Exam Creation (Teacher)

**Step 1: Basic Configuration**
- Select course
- Enter exam title
- Select source material(s)
- Specify page ranges to use for question generation (e.g., pages 1-15, 23-30)

**Step 2: Question Configuration**
- Number of Multiple Choice Questions (MCQ)
- Number of Fill-in-the-Blank questions
- Number of Open-Ended questions
- Points per question type
- Total exam points (auto-calculated)

**Step 3: Exam Settings**
- Time limit (minutes)
- Start date/time (when exam becomes available)
- End date/time (deadline)
- Shuffle questions (yes/no)
- Shuffle MCQ options (yes/no)
- Allow retakes (yes/no, max attempts)
- Show correct answers after submission (yes/no)

**Step 4: AI Generation**
- System extracts text from specified pages
- AI generates questions based on content:
  - MCQ: Question text, 4 options (A-D), correct answer marked
  - Fill-in-the-Blank: Sentence with blanks, acceptable answers for each blank
  - Open-Ended: Question text, grading rubric, model answer
- Teacher previews generated questions
- Teacher can edit, delete, or add questions manually
- Teacher approves final exam

**Step 5: Output Selection**
- Generate for online evaluation (publish to students)
- Generate for download/print (PDF with answer key)
- Both options can be selected

### 3.5 Exam Types & Question Formats

**Multiple Choice (MCQ):**
- Question text
- 4 answer options (A, B, C, D)
- One correct answer
- Grading: Exact match, full points or zero

**Fill-in-the-Blank:**
- Sentence/paragraph with one or more blanks
- Multiple acceptable answers per blank (synonyms, spelling variations)
- Grading: Fuzzy matching with tolerance for minor typos

**Open-Ended:**
- Question requiring written response
- Expected response length: short/medium/long
- AI-generated grading rubric with criteria and point allocations
- Model answer for AI reference
- Grading: AI evaluates against rubric, provides score and feedback

### 3.6 Exam Taking (Student)

**Available Exams:**
- List of exams available to student
- Shows: exam title, course, time limit, deadline, status (not started/in progress/completed)

**Starting Exam:**
- View exam instructions
- Confirm start (cannot pause once started)
- Timer begins

**During Exam:**
- View one question at a time or all questions
- Navigate between questions
- Answer questions:
  - MCQ: Select one option
  - Fill-in-the-Blank: Type answers in blank fields
  - Open-Ended: Type response in text area
- Auto-save answers every 30 seconds
- See remaining time
- See progress (answered vs. total questions)
- Flag questions for review

**Submitting Exam:**
- Review all answers before submission
- Confirm submission
- Cannot modify after submission
- If time expires, auto-submit with current answers

### 3.7 AI Grading

**MCQ Grading:**
- Exact match comparison
- Full points if correct, zero if incorrect
- 100% accuracy, instant

**Fill-in-the-Blank Grading:**
- Compare student answer to accepted answers
- Case-insensitive matching
- Fuzzy matching for minor typos (configurable threshold)
- Partial credit option for partially correct answers

**Open-Ended Grading:**
- AI evaluates response against:
  - Grading rubric criteria
  - Model answer
  - Expected keywords/concepts
- Produces:
  - Score per rubric criterion
  - Total score
  - Detailed feedback for student
  - Confidence score (0-1)
- If confidence < 70%, flag for teacher review

### 3.8 Results & Reports

**Student View:**
- Overall score and percentage
- Grade (A, B, C, D, F based on configurable thresholds)
- Time taken
- Breakdown by question type
- For each question:
  - Question text
  - Student's answer
  - Correct answer (if enabled by teacher)
  - Points awarded
  - AI feedback (for open-ended)
- Recommendations for improvement

**Teacher View - Individual Submission:**
- Student details
- All answers with grading details
- Override any score manually
- Add/edit feedback
- Flag for follow-up

**Teacher View - Class Results:**
- Summary statistics: mean, median, standard deviation, pass rate
- Grade distribution chart
- Question-by-question analysis (which questions students struggled with)
- List of all submissions with scores
- Flagged submissions requiring review
- Export results to CSV/Excel

### 3.9 Printable Exam Generation

**Exam Paper (Student Version):**
- Institution header/logo
- Exam title, course, date
- Student name/number fields (blank)
- Instructions
- All questions formatted for print
- Answer spaces/boxes

**Answer Key (Teacher Version):**
- All correct answers
- Grading rubrics for open-ended questions
- Point allocations

**Options:**
- Generate multiple versions (shuffled questions)
- Include/exclude answer key
- PDF format for download

### 3.10 Notifications

**SMS Notifications:**
- PIN delivery: "Your PIN for [Course]: [PIN]. Login at [URL]. Expires [Date]."
- Exam available: "[Course] exam is now available. Deadline: [Date]."
- Exam reminder: "Reminder: [Course] exam due in [X] hours."
- Grades available: "Your [Course] exam has been graded. Score: [X]%."

**In-App Notifications:**
- Same events as SMS
- Badge count for unread
- Notification history

---

## 4. Data Requirements

### 4.1 Teacher Data
- ID, email, password (hashed), name, phone, institution, created date, status

### 4.2 Student Data
- ID, student number, name, phone, email (optional), PIN (hashed), PIN expiry, created date, status

### 4.3 Course Data
- ID, teacher ID, name, code, description, academic year, created date

### 4.4 Material Data
- ID, course ID, title, file URL, file type, total pages, parsed content, upload date, processing status

### 4.5 Exam Data
- ID, course ID, material ID, title, status (draft/published/closed), time limit, start/end datetime, settings (shuffle, retakes, etc.), created date

### 4.6 Question Data
- ID, exam ID, type (mcq/fill_blank/open_ended), text, options (for MCQ), correct answer(s), points, grading rubric (for open-ended), order

### 4.7 Exam Attempt Data
- ID, student ID, exam ID, started at, submitted at, status, total score, max score, percentage, graded at

### 4.8 Answer Data
- ID, attempt ID, question ID, student response, is correct, points awarded, AI feedback, AI confidence, graded at

---

## 5. Business Rules

### 5.1 Exam Access Rules
- Student can only access exams for courses they are enrolled in
- Exam only accessible between start and end datetime
- Student cannot start exam after deadline
- Student cannot retake exam unless retakes are enabled and attempts remain

### 5.2 Grading Rules
- MCQ: Binary scoring (correct = full points, incorrect = 0)
- Fill-in-the-Blank: Accept multiple correct answers, optional partial credit
- Open-Ended: AI grades with rubric, scores below 70% confidence flagged for review
- Teacher can override any AI-assigned grade

### 5.3 PIN Rules
- 6-digit numeric PIN
- Unique per student
- Expires after 30 days (configurable)
- Can be regenerated by teacher
- Maximum 3 failed login attempts per 5 minutes

### 5.4 Exam Session Rules
- Auto-save answers every 30 seconds
- If connection lost, resume from last save
- Auto-submit when time expires
- Only one active session per student per exam
- Cannot access other apps during exam (optional proctoring)

---

## 6. Non-Functional Requirements

### 6.1 Performance
- Exam questions load within 2 seconds
- Auto-save completes within 1 second
- AI question generation within 60 seconds
- AI grading within 30 seconds per submission

### 6.2 Security
- All passwords hashed (bcrypt)
- All PINs hashed before storage
- HTTPS for all communications
- JWT tokens for authentication (15-minute expiry, refresh tokens)
- Rate limiting on login attempts
- Exam content encrypted at rest

### 6.3 Reliability
- Offline support for exam taking (sync when online)
- Auto-recovery from crashes during exam
- 99.9% uptime target

### 6.4 Scalability
- Support 10,000+ concurrent exam takers
- Support materials up to 100MB
- Support exams with up to 200 questions

---

## 7. User Interface Requirements

### 7.1 Teacher App Screens
1. Login / Register
2. Dashboard (courses overview, recent activity)
3. Course List
4. Course Detail (materials, students, exams)
5. Material Upload
6. Classlist Upload
7. Student List
8. Create Exam (multi-step wizard)
9. Question Editor
10. Exam Preview
11. Exam Results (class view)
12. Student Submission Detail
13. Grade Override
14. Reports & Analytics
15. Settings / Profile

### 7.2 Student App Screens
1. Login (student number + PIN)
2. Dashboard (available exams, recent results)
3. Exam List
4. Exam Instructions
5. Exam Session (question display, timer, navigation)
6. Exam Review (before submit)
7. Submission Confirmation
8. Results View
9. Detailed Feedback
10. History / Past Exams

### 7.3 UI/UX Principles
- Clean, minimal design
- Clear visual hierarchy
- Accessible (WCAG 2.1 AA)
- Support for dark mode
- Responsive to different screen sizes
- Loading states and progress indicators
- Clear error messages and recovery options
- Confirmation dialogs for destructive actions

---

## 8. Integration Requirements

### 8.1 AI/LLM Integration
- Connect to AI API (OpenAI, Claude, or similar)
- Send lecture content, receive generated questions
- Send student answers + rubric, receive grades + feedback
- Handle API rate limits and errors gracefully
- Fallback for AI service unavailability

### 8.2 SMS Integration
- Connect to SMS gateway (Twilio, Africa's Talking, or similar)
- Send PINs, exam notifications, grade notifications
- Track delivery status
- Handle failures with retry logic

### 8.3 File Storage
- Cloud storage for uploaded materials (S3, Supabase Storage, etc.)
- Secure access with signed URLs
- Support for large files (up to 100MB)

### 8.4 PDF Generation
- Generate printable exam papers
- Generate answer keys
- Support for custom headers/branding

---

## 9. Error Handling

| Scenario | System Response |
|----------|-----------------|
| Material upload fails | Show error, allow retry, suggest smaller file |
| AI generation fails | Show error, allow retry, offer manual question creation |
| SMS delivery fails | Retry 3 times, mark as failed, show in teacher dashboard |
| Exam session connection lost | Continue offline, sync when reconnected |
| Student submits after deadline | Block submission, show deadline passed message |
| PIN expired | Show expired message, instruct to contact teacher |
| AI grading confidence low | Auto-flag for teacher review, don't release grade until reviewed |

---

## 10. Success Metrics

- Exam creation time < 10 minutes (from upload to publish)
- AI grading accuracy > 90% (compared to teacher grades)
- Student exam completion rate > 95%
- System uptime > 99.9%
- Average teacher satisfaction > 4.5/5
- Average student satisfaction > 4.5/5

---

## 11. Future Considerations (Out of Scope for V1)

- Video proctoring during exams
- Plagiarism detection for open-ended answers
- Integration with Learning Management Systems (LMS)
- Multi-language support
- Adaptive testing (difficulty adjusts based on performance)
- Group/collaborative exams
- Peer review assignments
- Certificate generation

---

## 12. Glossary

- **PIN**: Personal Identification Number - 6-digit code sent to student via SMS for login
- **MCQ**: Multiple Choice Question - question with 4 options, one correct
- **Fill-in-the-Blank**: Question with missing words that student must provide
- **Open-Ended**: Question requiring free-form written response
- **Classlist**: CSV file containing student information for bulk enrollment
- **Rubric**: Grading criteria and point allocations for open-ended questions
- **Attempt**: A single instance of a student taking an exam
- **Flagged**: Submission marked for teacher review due to low AI confidence

---

*End of Specification*
