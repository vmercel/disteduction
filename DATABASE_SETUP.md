# Database Setup Instructions

## Step 1: Run the Schema SQL

1. Go to your Supabase dashboard: https://fugmpdwzrjpjxzqvfdkn.supabase.co
2. Navigate to the SQL Editor
3. Copy and paste the contents of `supabase/schema.sql`
4. Run the SQL to create all tables and policies

## Step 2: Create Teacher User

Since Supabase requires proper authentication, we'll create the teacher through the app's registration:

**Teacher Account:**
- Open the app
- Select "Teacher" role
- Click "Create Account"
- Fill in:
  - Name: Mercel Vubangsi
  - Email: vmercel@gmail.com
  - Phone: +16412331997
  - Institution: University of Bamenda
  - Password: marvelaaa
  - Confirm Password: marvelaaa
- Click "Create Account"

This will automatically:
1. Create the user in Supabase Auth
2. Create their teacher profile
3. Allow them to log in

## Step 3: Create Student User

The student is created via SQL since they use PIN-based auth (no Supabase Auth account needed):

1. Go to Supabase SQL Editor
2. Run this SQL:

```sql
INSERT INTO students (student_number, name, phone, email, pin_hash, pin_expiry)
VALUES (
  'STU001',
  'Darian Kezong',
  '+237677761884',
  'mvyiky5@gmail.com',
  '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92', -- SHA-256 hash of '123456'
  NOW() + INTERVAL '30 days'
);
```

**Student Login Credentials:**
- Student Number: STU001
- PIN: 123456

## Step 4: Test the App

**Teacher Login:**
- Email: vmercel@gmail.com
- Password: marvelaaa

**Student Login:**
- Student Number: STU001
- PIN: 123456

## OpenAI API Key Setup

To enable AI features (exam generation and grading):

1. Get your OpenAI API key from: https://platform.openai.com/api-keys
2. The system will prompt you to add it when needed
3. Add it to your environment variables as `EXPO_PUBLIC_OPENAI_API_KEY`

## Features Available

✅ **Teacher:**
- Create and manage courses
- Upload materials (structure ready, file upload next phase)
- Enroll students via classlist upload
- Create exams (manual and AI-generated)
- View and grade submissions
- Analytics and reports

✅ **Student:**
- View enrolled courses
- Take available exams
- View results and feedback
- Track performance

## Next Steps

After database setup:
1. Test teacher registration and login
2. Test student login with PIN
3. Create a test course
4. Upload a classlist or manually enroll the test student
5. Create and publish an exam
6. Have student take the exam
7. View results and grading

The foundation is complete - all user journeys are implemented and ready for testing!
