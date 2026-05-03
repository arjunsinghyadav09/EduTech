import mongoose, { Schema, Document, Model } from 'mongoose';

// ─── Enrollment Model ─────────────────────────────────────────────────────────
export interface IEnrollmentDocument extends Document {
  student: mongoose.Types.ObjectId;
  course: mongoose.Types.ObjectId;
  status: 'active' | 'completed' | 'dropped';
  progress: number;
  completedModules: mongoose.Types.ObjectId[];
  enrolledAt: Date;
  completedAt?: Date;
  lastAccessedAt: Date;
}

const EnrollmentSchema = new Schema<IEnrollmentDocument>(
  {
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    status: {
      type: String,
      enum: ['active', 'completed', 'dropped'],
      default: 'active',
    },
    progress: { type: Number, default: 0, min: 0, max: 100 },
    completedModules: [{ type: Schema.Types.ObjectId }],
    enrolledAt: { type: Date, default: Date.now },
    completedAt: { type: Date },
    lastAccessedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate enrollments
EnrollmentSchema.index({ student: 1, course: 1 }, { unique: true });
EnrollmentSchema.index({ student: 1, status: 1 });
EnrollmentSchema.index({ course: 1 });

export const Enrollment: Model<IEnrollmentDocument> =
  mongoose.models.Enrollment ||
  mongoose.model<IEnrollmentDocument>('Enrollment', EnrollmentSchema);

// ─── Assignment Model ─────────────────────────────────────────────────────────
export interface IAssignmentDocument extends Document {
  title: string;
  description: string;
  course: mongoose.Types.ObjectId;
  module?: mongoose.Types.ObjectId;
  dueDate: Date;
  maxScore: number;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AssignmentSchema = new Schema<IAssignmentDocument>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [150, 'Title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
    module: { type: Schema.Types.ObjectId },
    dueDate: { type: Date, required: [true, 'Due date is required'] },
    maxScore: {
      type: Number,
      required: true,
      min: [1, 'Max score must be at least 1'],
      max: [100, 'Max score cannot exceed 100'],
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

AssignmentSchema.index({ course: 1 });
AssignmentSchema.index({ dueDate: 1 });

export const Assignment: Model<IAssignmentDocument> =
  mongoose.models.Assignment ||
  mongoose.model<IAssignmentDocument>('Assignment', AssignmentSchema);

// ─── Submission Model ─────────────────────────────────────────────────────────
export interface ISubmissionDocument extends Document {
  assignment: mongoose.Types.ObjectId;
  student: mongoose.Types.ObjectId;
  content: string;
  attachmentUrl?: string;
  status: 'pending' | 'submitted' | 'graded';
  score?: number;
  feedback?: string;
  submittedAt: Date;
  gradedAt?: Date;
}

const SubmissionSchema = new Schema<ISubmissionDocument>(
  {
    assignment: { type: Schema.Types.ObjectId, ref: 'Assignment', required: true },
    student: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: {
      type: String,
      required: [true, 'Submission content is required'],
      maxlength: [5000, 'Content cannot exceed 5000 characters'],
    },
    attachmentUrl: { type: String },
    status: {
      type: String,
      enum: ['pending', 'submitted', 'graded'],
      default: 'submitted',
    },
    score: { type: Number, min: 0, max: 100 },
    feedback: { type: String, maxlength: [1000, 'Feedback cannot exceed 1000 characters'] },
    submittedAt: { type: Date, default: Date.now },
    gradedAt: { type: Date },
  },
  { timestamps: true }
);

SubmissionSchema.index({ assignment: 1, student: 1 }, { unique: true });
SubmissionSchema.index({ student: 1 });
SubmissionSchema.index({ status: 1 });

export const Submission: Model<ISubmissionDocument> =
  mongoose.models.Submission ||
  mongoose.model<ISubmissionDocument>('Submission', SubmissionSchema);
