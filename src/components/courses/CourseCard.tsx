import Link from 'next/link';
import { BookOpen, Clock, Users, Star } from 'lucide-react';
import { ICourse } from '@/types';
import { cn, formatDuration, formatCurrency, getLevelColor, truncate } from '@/lib/utils';

interface CourseCardProps {
  course: ICourse;
  enrolled?: boolean;
  progress?: number;
  showActions?: boolean;
}

export default function CourseCard({ course, enrolled, progress, showActions }: CourseCardProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const educator = course.educator as any;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden card-hover group">
      {/* Thumbnail */}
      <div className="relative h-44 bg-gradient-to-br from-brand-400 to-brand-700 overflow-hidden">
        {course.thumbnail ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={course.thumbnail}
            alt={course.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <BookOpen className="w-12 h-12 text-white/60" />
          </div>
        )}
        {/* Level badge */}
        <div className="absolute top-3 left-3">
          <span className={cn('badge font-medium capitalize', getLevelColor(course.level))}>
            {course.level}
          </span>
        </div>
        {/* Price */}
        <div className="absolute top-3 right-3">
          <span className="badge bg-white/90 text-slate-800 font-semibold">
            {formatCurrency(course.price)}
          </span>
        </div>
        {/* Progress overlay for enrolled */}
        {enrolled && progress !== undefined && (
          <div className="absolute bottom-0 left-0 right-0 bg-black/40 px-3 py-2">
            <div className="flex items-center justify-between text-white text-xs mb-1">
              <span>{progress}% complete</span>
              {progress === 100 && <span className="text-emerald-400 font-medium">Completed!</span>}
            </div>
            <div className="h-1 bg-white/30 rounded-full overflow-hidden">
              <div className="h-full bg-brand-400 rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-xs text-slate-400 bg-slate-50 px-2 py-0.5 rounded-md font-medium">
            {course.category}
          </span>
          <span className="text-xs text-slate-400">{course.modules?.length || 0} modules</span>
        </div>
        <h3 className="font-display font-semibold text-slate-900 text-base mb-1 leading-snug">
          {truncate(course.title, 60)}
        </h3>
        <p className="text-slate-500 text-xs leading-relaxed mb-4 line-clamp-2">
          {truncate(course.shortDescription, 100)}
        </p>

        {/* Meta */}
        <div className="flex items-center gap-3 text-xs text-slate-400 mb-4">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {formatDuration(course.totalDuration)}
          </span>
          <span className="flex items-center gap-1">
            <Users className="w-3.5 h-3.5" />
            {course.enrollmentCount}
          </span>
          {course.rating > 0 && (
            <span className="flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              {course.rating.toFixed(1)}
            </span>
          )}
        </div>

        {/* Educator */}
        <div className="flex items-center gap-2 pt-3 border-t border-slate-50">
          <div className="w-6 h-6 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 text-xs font-semibold flex-shrink-0">
            {educator?.name?.[0] || 'E'}
          </div>
          <span className="text-xs text-slate-500 flex-1 truncate">{educator?.name || 'Educator'}</span>

          {showActions && (
            <Link
              href={`/courses/${course._id}`}
              className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline flex-shrink-0"
            >
              {enrolled ? 'Continue →' : 'View →'}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
