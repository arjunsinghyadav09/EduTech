import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db/connection';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { BookOpen, Clock, CheckCircle, TrendingUp, ArrowRight } from 'lucide-react';
import { formatDuration, cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function MyCoursesPage() {
  const user = await getAuthUser();
  if (!user || user.role !== 'student') redirect('/dashboard');

  await connectToDatabase();

  const enrollments = await Enrollment.find({ student: user.id })
    .populate('course', 'title shortDescription thumbnail category level totalDuration modules educator')
    .sort({ lastAccessedAt: -1 })
    .lean();

  const active = enrollments.filter((e) => e.status === 'active');
  const completed = enrollments.filter((e) => e.status === 'completed');

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">My Courses</h2>
          <p className="text-slate-500 text-sm mt-1">{enrollments.length} total enrollments</p>
        </div>
        <Link
          href="/courses"
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors"
        >
          Explore More <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {enrollments.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-700 mb-2">No courses yet</h3>
          <p className="text-slate-400 text-sm mb-6">Start learning something new today</p>
          <Link href="/courses" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors">
            Browse Courses
          </Link>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <section>
              <h3 className="font-display font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-brand-500" />
                In Progress ({active.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {active.map((enrollment) => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const course = enrollment.course as any;
                  return (
                    <div key={enrollment._id.toString()} className="bg-white rounded-2xl border border-slate-100 overflow-hidden card-hover">
                      <div className="relative h-36 bg-gradient-to-br from-brand-400 to-brand-700 flex items-center justify-center">
                        <BookOpen className="w-10 h-10 text-white/60" />
                        <div className="absolute bottom-0 left-0 right-0 bg-black/30 px-4 py-2">
                          <div className="flex items-center justify-between text-white text-xs mb-1">
                            <span>{enrollment.progress}% complete</span>
                            <span>{enrollment.completedModules.length}/{course?.modules?.length || 0} modules</span>
                          </div>
                          <div className="h-1.5 bg-white/30 rounded-full overflow-hidden">
                            <div className="h-full bg-white rounded-full" style={{ width: `${enrollment.progress}%` }} />
                          </div>
                        </div>
                      </div>
                      <div className="p-5">
                        <span className="text-xs text-slate-400 font-medium">{course?.category}</span>
                        <h4 className="font-semibold text-slate-800 mt-1 mb-2 text-sm leading-snug line-clamp-2">{course?.title}</h4>
                        <div className="flex items-center gap-3 text-xs text-slate-400 mb-4">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" />{formatDuration(course?.totalDuration || 0)}</span>
                          <span className="capitalize">{course?.level}</span>
                        </div>
                        <Link
                          href={`/courses/${course?._id}`}
                          className="block w-full text-center py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
                        >
                          Continue →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {completed.length > 0 && (
            <section>
              <h3 className="font-display font-semibold text-slate-800 mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                Completed ({completed.length})
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {completed.map((enrollment) => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const course = enrollment.course as any;
                  return (
                    <div key={enrollment._id.toString()} className={cn('bg-white rounded-2xl border border-emerald-100 overflow-hidden opacity-80 hover:opacity-100 transition-opacity')}>
                      <div className="h-2 bg-emerald-500" />
                      <div className="p-5">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-4 h-4 text-emerald-500" />
                          <span className="text-xs font-medium text-emerald-600">Completed</span>
                        </div>
                        <h4 className="font-semibold text-slate-800 text-sm line-clamp-2 mb-3">{course?.title}</h4>
                        <Link href={`/courses/${course?._id}`} className="text-xs text-brand-600 hover:underline">
                          Review course →
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
