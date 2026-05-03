# EduFlow — AI-Powered EdTech Platform

> A full-stack, production-ready course management platform built with Next.js 15, MongoDB, and Gemini AI.

**Live Demo:** [eduflow.vercel.app](https://eduflow.vercel.app) | **GitHub:** [arjunsinghyadav09](https://github.com/arjunsinghyadav09) | **LinkedIn:** [arjunsinghyadav09](https://linkedin.com/in/arjunsinghyadav09)

---

## 🚀 Features

### Core Platform
- **Role-based access control** — Students, Educators, and Admins with granular permissions
- **JWT authentication** — Secure httpOnly cookie-based sessions (7-day expiry)
- **Full CRUD** — Courses, modules, enrollments, assignments, and submissions
- **Progress tracking** — Module-level completion with live progress bars

### AI-Powered Features
- **AI Course Outline Generator** — Input a topic, get a complete curriculum via Gemini
- **AI Quiz Generator** — Generate MCQs from module content automatically
- Graceful fallback with mock responses when no API key configured

### Technical Highlights
- Server-side rendering (SSR) + Static Generation where appropriate
- MongoDB with Mongoose + connection pooling
- Zod schema validation on all API inputs
- Text search indexes for course discovery
- Responsive design (mobile-first)
- ARIA-accessible components

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS + custom design system |
| Database | MongoDB + Mongoose ODM |
| Auth | Custom JWT with `jose` (Edge-compatible) |
| AI | Google Gemini 1.5 Flash |
| Forms | React Hook Form + Zod |
| Testing | Jest (unit) + Playwright (E2E) |
| Deployment | Vercel + GitHub Actions CI/CD |

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/                  # API routes
│   │   ├── auth/             # login, register, logout, me
│   │   ├── courses/          # CRUD + [id]
│   │   ├── enrollments/      # enroll + progress
│   │   ├── assignments/      # create + list
│   │   └── ai/               # generate-outline, generate-quiz
│   ├── auth/                 # Login & Register pages
│   ├── courses/              # Browse, Detail, Create, Edit
│   ├── dashboard/            # All dashboard pages
│   └── page.tsx              # Landing page
├── components/
│   ├── courses/              # CourseCard, Filters, EnrollButton
│   ├── dashboard/            # CreateAssignmentButton
│   ├── layout/               # Sidebar, DashboardHeader
│   └── ui/                   # Toast, Toaster
├── hooks/                    # useAuth, useToast
├── lib/
│   ├── auth.ts               # JWT sign/verify/cookie
│   ├── db/
│   │   ├── connection.ts     # MongoDB pooling
│   │   └── models/           # User, Course, Enrollment, Assignment
│   ├── utils/                # helpers
│   └── validations/          # Zod schemas
├── middleware.ts              # Route protection
└── types/                    # TypeScript interfaces
```

---

## ⚡ Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/arjunsinghyadav09/eduflow.git
cd eduflow
npm install
```

### 2. Environment Variables

```bash
cp .env.example .env.local
```

Fill in your `.env.local`:

```env
MONGODB_URI=mongodb+srv://...
JWT_SECRET=your-super-secret-key-minimum-32-chars
GEMINI_API_KEY=your-gemini-key  # Optional - works without
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. Demo Credentials

| Role | Email | Password |
|---|---|---|
| Student | student@demo.com | Demo1234 |
| Educator | educator@demo.com | Demo1234 |

---

## 🔒 Security Architecture

### Authentication
- Passwords hashed with **bcrypt** (12 salt rounds)
- JWT signed with HS256, stored in **httpOnly + SameSite=Lax** cookies
- Token expiry: 7 days (refreshed on profile update)
- Edge-compatible `jose` library (works in Next.js middleware)

### API Security
- All protected endpoints verify JWT on every request
- Role-based authorization (student/educator/admin)
- Ownership checks — educators can only modify their own courses

### Input Validation
- **Zod schemas** on every API route — type-safe validation with descriptive error messages
- HTML sanitization utility for user-generated content
- MongoDB injection prevention via Mongoose's typed schemas

### HTTP Security Headers (via Vercel)
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Strict-Transport-Security`
- `X-XSS-Protection`

### Data Protection
- Passwords excluded from all queries (`select: false`)
- User model's `toJSON` transformer removes password field
- Sensitive env vars stored as Vercel encrypted secrets

---

## 🧪 Testing

### Unit Tests (Jest)
```bash
npm test
npm test -- --coverage
```

Tests cover: utility functions (formatDuration, formatCurrency, calculateProgress, getInitials, getLevelColor, etc.)

### E2E Tests (Playwright)
```bash
npm run test:e2e
```

Covers: Landing page, Register flow, Login, Dashboard protection, Course filtering

---

## 🚢 Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Set environment variables in Vercel dashboard
4. Auto-deploys on every push to `main`

### CI/CD Pipeline (GitHub Actions)

```
Push → Lint → TypeScript Check → Unit Tests → Build → E2E Tests → Deploy
```

See `.github/workflows/ci-cd.yml` for full configuration.

---

## 📊 Database Schema

### Collections
- **users** — name, email (unique), password (hashed), role, avatar, bio
- **courses** — title, description, modules[], educator (ref), category, level, status, tags, price
- **enrollments** — student (ref), course (ref), progress, completedModules[], status
- **assignments** — title, description, course (ref), dueDate, maxScore, createdBy
- **submissions** — assignment (ref), student (ref), content, score, feedback, status

### Indexes
- `users.email` — unique
- `courses` — text index on title/description/tags, compound on educator+status
- `enrollments` — unique on student+course, index on student+status
- `submissions` — unique on assignment+student

---

## 🌐 Real-World Considerations

| Challenge | Solution |
|---|---|
| Connection pooling | Mongoose cached connection with `maxPoolSize: 10` |
| Hot reload in dev | Global connection cache prevents multiple connections |
| Large course datasets | Pagination (limit 50 max), text search indexes |
| Concurrent enrollments | Unique index on (student, course) prevents duplicates |
| Course deletion | Soft delete (archive) preserves enrolled student data |
| AI API quota | Graceful fallback to mock responses |
| Token security | httpOnly cookie, secure in production, SameSite=Lax |

---

## 👤 Developer

**Arjun Singh Yadav**
- GitHub: [arjunsinghyadav09](https://github.com/arjunsinghyadav09)
- LinkedIn: [arjunsinghyadav09](https://linkedin.com/in/arjunsinghyadav09)
- Email: arjunsinghyadav.dev@gmail.com
- Portfolio: [arjunsinghpf.netlify.app](https://arjunsinghpf.netlify.app)

Built as the **House of Edtech Fullstack Developer Assignment (Jan 2026.1)**
