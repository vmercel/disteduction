# Distance Education Administration & Evaluation System

AI-powered mobile application (React Native) for distance education that enables teachers to create, administer, and grade examinations automatically, while allowing students to take exams and receive instant feedback.

## 📁 Project Structure

```
disteduction/
├── server/                 # Backend API (Express.js + TypeScript)
│   ├── src/
│   │   ├── index.ts       # Server entry point
│   │   ├── app.ts         # Express app configuration
│   │   ├── routes/        # API route handlers
│   │   ├── services/      # Business logic & external services
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── utils/         # Helper functions
│   │   └── types/         # TypeScript type definitions
│   ├── database/          # Database schemas and migrations
│   ├── package.json
│   ├── tsconfig.json
│   └── .env              # Server environment variables
│
├── mobileui/              # Mobile App (React Native + Expo)
│   ├── app/              # Expo Router screens
│   │   ├── (auth)/       # Authentication screens
│   │   ├── (teacher)/    # Teacher role screens
│   │   └── (student)/    # Student role screens
│   ├── components/        # Reusable UI components
│   ├── contexts/          # React contexts
│   ├── hooks/            # Custom React hooks
│   ├── services/         # API client & Supabase
│   ├── constants/        # Theme, colors, styles
│   ├── assets/           # Images, fonts
│   ├── package.json
│   ├── tsconfig.json
│   └── .env              # Mobile app environment variables
│
├── package.json           # Root workspace configuration
└── IMPLEMENTATION_PLAN.md # Detailed implementation roadmap
```

## 🚀 Getting Started

### Prerequisites

- Node.js >= 18.0.0
- npm or pnpm
- Expo CLI (for mobile development)
- iOS Simulator / Android Emulator (optional, for testing)

### Installation

1. **Clone the repository** (if from git)
   ```bash
   cd disteduction
   ```

2. **Install dependencies for all workspaces**
   ```bash
   npm install
   cd server && npm install
   cd ../mobileui && npm install
   ```

3. **Set up environment variables**

   **Server (.env in server/)**:
   ```env
   PORT=3000
   NODE_ENV=development
   SUPABASE_URL=your_supabase_url
   SUPABASE_SERVICE_KEY=your_service_key
   OPENAI_API_KEY=your_openai_key
   TWILIO_ACCOUNT_SID=your_twilio_sid
   TWILIO_AUTH_TOKEN=your_twilio_token
   TWILIO_PHONE_NUMBER=your_twilio_number
   JWT_SECRET=your_jwt_secret
   ```

   **Mobile (.env in mobileui/)**:
   ```env
   EXPO_PUBLIC_API_URL=http://localhost:3000/api/v1
   EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
   ```

4. **Set up the database**
   - Follow instructions in `server/database/schema.sql`
   - Run the SQL script in your Supabase dashboard

### Running the Application

#### Development Mode (Both Server and Mobile)

```bash
# From root directory
npm run dev
```

This will start both:
- **Server**: http://localhost:3000
- **Mobile App**: Expo dev server (scan QR code with Expo Go app)

#### Run Separately

**Server only**:
```bash
cd server
npm run dev
# Server runs at http://localhost:3000
```

**Mobile app only**:
```bash
cd mobileui
npm start
# Choose platform: iOS, Android, or Web
```

## 📱 Mobile App Commands

```bash
cd mobileui

npm start          # Start Expo development server
npm run android    # Launch on Android emulator
npm run ios        # Launch on iOS simulator
npm run web        # Launch in web browser
npm run lint       # Run ESLint
```

## 🖥️ Server Commands

```bash
cd server

npm run dev        # Start development server with hot reload
npm run build      # Build TypeScript to JavaScript
npm start          # Run production server
npm run lint       # Run ESLint
```

## 🏗️ Architecture

### Backend (Server)

- **Framework**: Express.js with TypeScript
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth + JWT
- **AI Integration**: OpenAI GPT-4
- **SMS**: Twilio
- **Security**: Helmet, CORS, Rate Limiting
- **Logging**: Custom logger with timestamps

### Frontend (Mobile)

- **Framework**: React Native with Expo SDK 53
- **Routing**: Expo Router (file-based)
- **State Management**: Zustand + React Context
- **API Client**: Axios with interceptors
- **Database**: Supabase client
- **UI**: Custom component library
- **Icons**: @expo/vector-icons (Ionicons)
- **Animations**: Lottie, React Native Reanimated

## 🔑 Key Features

### Teacher Features
- ✅ Email/password authentication
- ✅ Create and manage courses
- ✅ Upload lecture materials (PDF, DOCX, PPTX)
- 🚧 AI-powered exam generation
- 🚧 Manual question creation and editing
- 🚧 Student enrollment via CSV upload
- 🚧 Automatic grading with AI
- 🚧 Grade override and review
- 🚧 Analytics and reports
- 🚧 Downloadable PDF exams

### Student Features
- ✅ PIN-based authentication (SMS delivery)
- ✅ View enrolled courses
- 🚧 Take online exams with timer
- 🚧 Auto-save answers
- 🚧 Offline exam support
- 🚧 View results and feedback
- 🚧 Performance analytics

### System Features
- ✅ Row-Level Security (RLS) policies
- ✅ Real-time auth state management
- 🚧 AI question generation
- 🚧 AI answer grading
- 🚧 SMS notifications (Twilio)
- 🚧 File upload and parsing
- 🚧 Background job processing
- 🚧 Comprehensive error handling

✅ = Implemented | 🚧 = In Progress/Planned

## 📊 Database Schema

Main tables:
- `teachers` - Teacher profiles
- `students` - Student profiles with PIN authentication
- `courses` - Course information
- `enrollments` - Student-course relationships
- `materials` - Uploaded lecture materials
- `exams` - Exam configurations
- `questions` - Exam questions (MCQ, Fill-in-the-Blank, Open-Ended)
- `exam_attempts` - Student exam sessions
- `answers` - Student answers with AI grading

See `server/database/schema.sql` for complete schema.

## 🧪 Testing

### Test Accounts

**Teacher**:
- Email: vmercel@gmail.com
- Password: marvelaaa

**Student**:
- Student Number: STU001
- PIN: 123456

## 🔧 Troubleshooting

### Common Issues

1. **Port 3000 already in use**
   ```bash
   lsof -ti:3000 | xargs kill -9
   ```

2. **Expo module errors**
   ```bash
   cd mobileui
   npx expo install --fix
   ```

3. **TypeScript errors**
   ```bash
   cd server && npm run build
   cd ../mobileui && npx tsc --noEmit
   ```

4. **Environment variables not loading**
   - Ensure .env files exist in both `server/` and `mobileui/`
   - Restart development servers after changing .env

## 📚 API Documentation

Server API is available at: `http://localhost:3000/api/v1`

Main endpoints:
- `GET /health` - Server health check
- `POST /api/v1/auth/login` - Teacher login
- `POST /api/v1/auth/student-login` - Student PIN login
- `GET /api/v1/courses` - List courses
- `POST /api/v1/courses` - Create course
- (More endpoints being added)

## 🛠️ Development Workflow

1. Create feature branch
2. Implement changes in server/ or mobileui/
3. Test locally
4. Update IMPLEMENTATION_PLAN.md checklist
5. Commit with descriptive message
6. (Future) Create pull request

## 📖 Documentation

- [Complete System Specification](./distance-education-system-specification.md)
- [Implementation Plan](./IMPLEMENTATION_PLAN.md)
- [Database Setup Guide](./DATABASE_SETUP.md)

## 🤝 Contributing

This is a private project. For collaboration inquiries, contact the project owner.

## 📄 License

Private - All rights reserved

---

**Project Status**: 🚧 In Active Development

**Current Phase**: Phase 1 - Enhanced State Management & Data Architecture

**Last Updated**: 2025-12-25
