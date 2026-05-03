import { z } from 'zod';

// ─── Auth Schemas ─────────────────────────────────────────────────────────────
export const RegisterSchema = z.object({
  name: z
    .string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name cannot exceed 50 characters')
    .trim(),
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
  role: z.enum(['student', 'educator']).default('student'),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address').toLowerCase().trim(),
  password: z.string().min(1, 'Password is required'),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;

// ─── Course Schemas ───────────────────────────────────────────────────────────
export const ModuleSchema = z.object({
  title: z.string().min(3).max(100).trim(),
  description: z.string().min(10).max(500).trim(),
  content: z.string().min(20, 'Content must be at least 20 characters').trim(),
  videoUrl: z.string().url('Invalid video URL').optional().or(z.literal('')),
  duration: z.number().int().min(1, 'Duration must be at least 1 minute'),
  order: z.number().int().min(0),
});

export const CourseSchema = z.object({
  title: z
    .string()
    .min(5, 'Title must be at least 5 characters')
    .max(100, 'Title cannot exceed 100 characters')
    .trim(),
  description: z
    .string()
    .min(50, 'Description must be at least 50 characters')
    .max(5000)
    .trim(),
  shortDescription: z
    .string()
    .min(10, 'Short description required')
    .max(200)
    .trim(),
  category: z.enum([
    'Web Development',
    'Mobile Development',
    'Data Science',
    'Machine Learning',
    'DevOps',
    'Design',
    'Business',
    'Marketing',
    'Other',
  ]),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  tags: z
    .array(z.string().trim().toLowerCase())
    .max(10, 'Maximum 10 tags allowed')
    .default([]),
  price: z.number().min(0, 'Price cannot be negative'),
  thumbnail: z.string().url().optional().or(z.literal('')),
  modules: z.array(ModuleSchema).min(1, 'At least one module is required').default([]),
});

export const UpdateCourseSchema = CourseSchema.partial();

export type CourseInput = z.infer<typeof CourseSchema>;
export type ModuleInput = z.infer<typeof ModuleSchema>;

// ─── Assignment Schemas ───────────────────────────────────────────────────────
export const AssignmentSchema = z.object({
  title: z.string().min(5).max(150).trim(),
  description: z.string().min(20).max(2000).trim(),
  courseId: z.string().min(1, 'Course is required'),
  dueDate: z
    .string()
    .refine((d) => new Date(d) > new Date(), {
      message: 'Due date must be in the future',
    }),
  maxScore: z.number().int().min(1).max(100),
});

export type AssignmentInput = z.infer<typeof AssignmentSchema>;

// ─── Submission Schemas ───────────────────────────────────────────────────────
export const SubmissionSchema = z.object({
  content: z
    .string()
    .min(10, 'Submission must be at least 10 characters')
    .max(5000)
    .trim(),
  attachmentUrl: z.string().url().optional().or(z.literal('')),
});

export const GradeSubmissionSchema = z.object({
  score: z.number().min(0).max(100),
  feedback: z.string().max(1000).trim().optional(),
});

// ─── Profile Schema ───────────────────────────────────────────────────────────
export const UpdateProfileSchema = z.object({
  name: z.string().min(2).max(50).trim().optional(),
  bio: z.string().max(500).trim().optional(),
  avatar: z.string().url().optional().or(z.literal('')),
});

// ─── AI Schema ───────────────────────────────────────────────────────────────
export const AIOutlineSchema = z.object({
  topic: z.string().min(3).max(200).trim(),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  targetAudience: z.string().min(5).max(200).trim(),
  numModules: z.number().int().min(3).max(15).default(5),
});

export type AIOutlineInput = z.infer<typeof AIOutlineSchema>;
