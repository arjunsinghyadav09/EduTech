// ─── User Types ──────────────────────────────────────────────────────────────
export type UserRole = 'student' | 'educator' | 'admin';

export interface IUser {
  _id: string;
  name: string;
  email: string;
  password?: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
}

// ─── Course Types ─────────────────────────────────────────────────────────────
export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';
export type CourseStatus = 'draft' | 'published' | 'archived';

export interface IModule {
  _id: string;
  title: string;
  description: string;
  content: string;
  videoUrl?: string;
  duration: number; // minutes
  order: number;
}

export interface ICourse {
  _id: string;
  title: string;
  description: string;
  shortDescription: string;
  thumbnail?: string;
  educator: IUser | string;
  modules: IModule[];
  category: string;
  level: CourseLevel;
  status: CourseStatus;
  tags: string[];
  price: number;
  enrollmentCount: number;
  rating: number;
  totalDuration: number; // minutes
  createdAt: Date;
  updatedAt: Date;
}

// ─── Enrollment Types ─────────────────────────────────────────────────────────
export type EnrollmentStatus = 'active' | 'completed' | 'dropped';

export interface IEnrollment {
  _id: string;
  student: IUser | string;
  course: ICourse | string;
  status: EnrollmentStatus;
  progress: number; // 0–100
  completedModules: string[];
  enrolledAt: Date;
  completedAt?: Date;
  lastAccessedAt: Date;
}

// ─── Assignment Types ─────────────────────────────────────────────────────────
export type AssignmentStatus = 'pending' | 'submitted' | 'graded';

export interface IAssignment {
  _id: string;
  title: string;
  description: string;
  course: ICourse | string;
  module?: IModule | string;
  dueDate: Date;
  maxScore: number;
  createdBy: IUser | string;
  createdAt: Date;
}

export interface ISubmission {
  _id: string;
  assignment: IAssignment | string;
  student: IUser | string;
  content: string;
  attachmentUrl?: string;
  status: AssignmentStatus;
  score?: number;
  feedback?: string;
  submittedAt: Date;
  gradedAt?: Date;
}

// ─── API Response Types ───────────────────────────────────────────────────────
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ─── Dashboard Stats ──────────────────────────────────────────────────────────
export interface StudentDashboardStats {
  enrolledCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  totalHoursLearned: number;
  averageProgress: number;
  recentActivity: RecentActivity[];
}

export interface EducatorDashboardStats {
  totalCourses: number;
  publishedCourses: number;
  totalStudents: number;
  totalRevenue: number;
  averageRating: number;
  recentEnrollments: RecentActivity[];
}

export interface RecentActivity {
  id: string;
  type: 'enrollment' | 'completion' | 'submission' | 'grade';
  message: string;
  timestamp: Date;
  courseTitle?: string;
}

// ─── AI Types ────────────────────────────────────────────────────────────────
export interface AIGeneratedOutline {
  title: string;
  description: string;
  modules: {
    title: string;
    description: string;
    topics: string[];
    estimatedDuration: number;
  }[];
  targetAudience: string;
  prerequisites: string[];
  learningOutcomes: string[];
}

export interface AIGeneratedQuiz {
  questions: {
    question: string;
    options: string[];
    correctAnswer: number;
    explanation: string;
  }[];
}
