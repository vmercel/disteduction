-- Seed file to create test users
-- Run this after creating the schema

-- Create teacher user in auth.users (Supabase Auth)
-- Note: This needs to be done through Supabase Auth API or Dashboard
-- Password: marvelaaa
-- The teacher profile will be created automatically via trigger or signup function

-- For now, we'll create placeholder entries that will be linked when users sign up
-- The actual user creation with password should be done through the app's registration

-- Insert student (PIN-based auth, no auth.users entry needed)
-- Student: Darian Kezong
-- PIN will be: 123456 (hashed)
-- PIN expiry: 30 days from now

INSERT INTO students (student_number, name, phone, email, pin_hash, pin_expiry)
VALUES (
  'STU001',
  'Darian Kezong',
  '+237677761884',
  'mvyiky5@gmail.com',
  '$2a$10$vQHvXLcb8rKLPKZO5h5eHO1xJfVHKh0Wp.FqFJF0O8YQGMRfPYRk2', -- bcrypt hash of '123456'
  NOW() + INTERVAL '30 days'
)
ON CONFLICT (student_number) DO NOTHING;

-- Note: Teacher will be created when they register through the app
-- Email: vmercel@gmail.com
-- Password: marvelaaa
-- This will automatically create their profile in the teachers table
