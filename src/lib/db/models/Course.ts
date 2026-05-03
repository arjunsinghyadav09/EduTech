import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IModuleDocument {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  content: string;
  videoUrl?: string;
  duration: number;
  order: number;
}

export interface ICourseDocument extends Document {
  title: string;
  description: string;
  shortDescription: string;
  thumbnail?: string;
  educator: mongoose.Types.ObjectId;
  modules: IModuleDocument[];
  category: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  status: 'draft' | 'published' | 'archived';
  tags: string[];
  price: number;
  enrollmentCount: number;
  rating: number;
  totalDuration: number;
  createdAt: Date;
  updatedAt: Date;
}

const ModuleSchema = new Schema<IModuleDocument>({
  title: {
    type: String,
    required: [true, 'Module title is required'],
    trim: true,
    maxlength: [100, 'Module title cannot exceed 100 characters'],
  },
  description: {
    type: String,
    required: [true, 'Module description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters'],
  },
  content: {
    type: String,
    required: [true, 'Module content is required'],
  },
  videoUrl: { type: String },
  duration: {
    type: Number,
    required: true,
    min: [1, 'Duration must be at least 1 minute'],
  },
  order: {
    type: Number,
    required: true,
  },
});

const CourseSchema = new Schema<ICourseDocument>(
  {
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
      minlength: [5, 'Title must be at least 5 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      maxlength: [5000, 'Description cannot exceed 5000 characters'],
    },
    shortDescription: {
      type: String,
      required: [true, 'Short description is required'],
      maxlength: [200, 'Short description cannot exceed 200 characters'],
    },
    thumbnail: { type: String },
    educator: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    modules: [ModuleSchema],
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: [
        'Web Development',
        'Mobile Development',
        'Data Science',
        'Machine Learning',
        'DevOps',
        'Design',
        'Business',
        'Marketing',
        'Other',
      ],
    },
    level: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    tags: [{ type: String, trim: true, lowercase: true }],
    price: {
      type: Number,
      required: true,
      min: [0, 'Price cannot be negative'],
    },
    enrollmentCount: { type: Number, default: 0 },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    totalDuration: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Auto-calculate totalDuration from modules
CourseSchema.pre('save', function (next) {
  if (this.modules && this.modules.length > 0) {
    this.totalDuration = this.modules.reduce((acc, mod) => acc + mod.duration, 0);
  }
  next();
});

// Text search index
CourseSchema.index({ title: 'text', description: 'text', tags: 'text' });
CourseSchema.index({ educator: 1, status: 1 });
CourseSchema.index({ category: 1, level: 1, status: 1 });
CourseSchema.index({ enrollmentCount: -1 });

export const Course: Model<ICourseDocument> =
  mongoose.models.Course || mongoose.model<ICourseDocument>('Course', CourseSchema);
