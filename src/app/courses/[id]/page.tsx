import { notFound } from 'next/navigation';
import Link from 'next/link';
import { connectToDatabase } from '@/lib/db/connection';
import { Course } from '@/lib/db/models/Course';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { getAuthUser } from '@/lib/auth';
import { formatDuration, formatCurrency, getLevelColor, cn } from '@/lib/utils';
import { BookOpen, Clock, Users, Star, CheckCircle, Play, ArrowLeft } from 'lucide-react';
import EnrollButton from '@/components/courses/EnrollButton';

export const dynamic = 'force-dynamic';

type Params = { params: Promise<{ id: string }> };

export default async function CourseDetailPage({ params }: Params) {
  const { id } = await params;
  await connectToDatabase();

  const course = await Course.findOne({ _id: id, status: 'published' })
    .populate('educator', 'name avatar bio')
    .lean();

  if (!course) notFound();

  const user = await getAuthUser();
  let enrollment = null;
  if (user?.role === 'student') {
    enrollment = await Enrollment.findOne({ student: user.id, course: id }).lean();
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const educator = course.educator as any;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Back */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/courses" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Courses
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className={cn('badge', getLevelColor(course.level))}>{course.level}</span>
                <span className="badge bg-slate-100 text-slate-600">{course.category}</span>
              </div>
              <h1 className="font-display text-3xl font-bold text-slate-900 mb-3">{course.title}</h1>
              <p className="text-slate-600 leading-relaxed">{course.shortDescription}</p>

              {/* Meta */}
              <div className="flex flex-wrap items-center gap-5 mt-4 text-sm text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {formatDuration(course.totalDuration)}
                </span>
                <span className="flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  {course.modules.length} modules
                </span>
                <span className="flex items-center gap-1.5">
                  <Users className="w-4 h-4" />
                  {course.enrollmentCount} students
                </span>
                {course.rating > 0 && (
                  <span className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    {course.rating.toFixed(1)}
                  </span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-xl border border-slate-100 p-6">
              <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">About this course</h2>
              <div className="prose prose-sm text-slate-600 max-w-none whitespace-pre-line">
                {course.description}
              </div>
              {course.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-5">
                  {course.tags.map((tag) => (
                    <span key={tag} className="badge bg-slate-100 text-slate-600">#{tag}</span>
                  ))}
                </div>
              )}
            </div>

            {/* Curriculum */}
            <div className="bg-white rounded-xl border border-slate-100 p-6">
              <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">
                Course Curriculum
                <span className="text-sm font-normal text-slate-400 ml-2">({course.modules.length} modules)</span>
              </h2>
              <div className="space-y-2">
                {course.modules.sort((a, b) => a.order - b.order).map((module, idx) => (
                  <div key={module._id.toString()} className="flex items-center gap-4 p-4 rounded-lg bg-slate-50 hover:bg-slate-100 transition-colors group">
                    <div className="w-8 h-8 rounded-full bg-brand-100 text-brand-600 flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800">{module.title}</p>
                      <p className="text-xs text-slate-400 mt-0.5">{module.description}</p>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-slate-400">
                      {module.videoUrl && <Play className="w-3.5 h-3.5" />}
                      <span>{formatDuration(module.duration)}</span>
                    </div>
                    {enrollment && (
                      <CheckCircle className={cn(
                        'w-4 h-4 flex-shrink-0',
                        enrollment.completedModules?.some((m) => m.toString() === module._id.toString())
                          ? 'text-emerald-500'
                          : 'text-slate-200'
                      )} />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Educator */}
            <div className="bg-white rounded-xl border border-slate-100 p-6">
              <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Your Instructor</h2>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-bold text-xl flex-shrink-0">
                  {educator?.name?.[0]}
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{educator?.name}</p>
                  <p className="text-sm text-slate-500 mt-1">{educator?.bio || 'Experienced educator on EduFlow'}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-slate-100 p-6 sticky top-4">
              {/* Price */}
              <div className="text-3xl font-display font-bold text-slate-900 mb-1">
                {formatCurrency(course.price)}
              </div>
              {course.price > 0 && (
                <p className="text-xs text-slate-400 mb-5">One-time payment, lifetime access</p>
              )}

              {/* Enroll / Status */}
              {user ? (
                enrollment ? (
                  <div className="space-y-3">
                    <div className="text-center py-3 px-4 rounded-lg bg-emerald-50 border border-emerald-200">
                      <div className="flex items-center justify-center gap-2 text-emerald-700 font-medium text-sm mb-2">
                        <CheckCircle className="w-4 h-4" /> Enrolled
                      </div>
                      <div className="text-xs text-emerald-600">{enrollment.progress}% complete</div>
                    </div>
                    <Link
                      href={`/dashboard/my-courses`}
                      className="block w-full text-center py-2.5 rounded-lg bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 transition-colors"
                    >
                      Continue Learning →
                    </Link>
                  </div>
                ) : user.role === 'student' ? (
                  <EnrollButton courseId={id} />
                ) : (
                  <p className="text-sm text-slate-500 text-center py-3 bg-slate-50 rounded-lg">
                    Educators cannot enroll in courses
                  </p>
                )
              ) : (
                <div className="space-y-3">
                  <Link
                    href={`/auth/register?redirect=/courses/${id}`}
                    className="block w-full text-center py-2.5 rounded-lg bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 transition-colors"
                  >
                    Sign Up to Enroll
                  </Link>
                  <Link
                    href={`/auth/login?redirect=/courses/${id}`}
                    className="block w-full text-center py-2.5 rounded-lg border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors"
                  >
                    Sign In
                  </Link>
                </div>
              )}

              {/* Course details list */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-3">
                {[
                  { icon: BookOpen, label: `${course.modules.length} modules` },
                  { icon: Clock, label: `${formatDuration(course.totalDuration)} total` },
                  { icon: Users, label: `${course.enrollmentCount} enrolled` },
                  { icon: CheckCircle, label: 'Certificate on completion' },
                ].map(({ icon: Icon, label }) => (
                  <div key={label} className="flex items-center gap-3 text-sm text-slate-600">
                    <Icon className="w-4 h-4 text-brand-500 flex-shrink-0" />
                    {label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
