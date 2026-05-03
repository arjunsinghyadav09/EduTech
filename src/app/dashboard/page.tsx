import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db/connection';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { Course } from '@/lib/db/models/Course';
import { Assignment } from '@/lib/db/models/Enrollment';
import { formatDuration, formatRelativeTime } from '@/lib/utils';
import {
  BookOpen,
  TrendingUp,
  Award,
  Clock,
  Users,
  Star,
  BarChart3,
  ArrowRight,
  CheckCircle,
} from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getAuthUser();
  if (!user) return null;

  await connectToDatabase();

  if (user.role === 'student') {
    // Student dashboard data
    const enrollments = await Enrollment.find({ student: user.id })
      .populate('course', 'title thumbnail category level totalDuration modules')
      .sort({ lastAccessedAt: -1 })
      .limit(10)
      .lean();

    const totalEnrolled = enrollments.length;
    const completed = enrollments.filter((e) => e.status === 'completed').length;
    const inProgress = enrollments.filter((e) => e.status === 'active').length;
    const avgProgress = totalEnrolled > 0
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progress, 0) / totalEnrolled)
      : 0;

    const recentEnrollments = enrollments.slice(0, 4);

    const pendingAssignments = await Assignment.find({
      course: { $in: enrollments.map((e) => e.course) },
      dueDate: { $gte: new Date() },
    }).populate('course', 'title').sort({ dueDate: 1 }).limit(5).lean();

    return (
      <div className="space-y-8">
        {/* Welcome */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              Welcome back, {user.name.split(' ')[0]}! 👋
            </h2>
            <p className="text-slate-500 mt-1 text-sm">Continue your learning journey</p>
          </div>
          <Link
            href="/courses"
            className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
          >
            Explore Courses <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Enrolled', value: totalEnrolled, icon: BookOpen, color: 'bg-brand-50 text-brand-600' },
            { label: 'In Progress', value: inProgress, icon: TrendingUp, color: 'bg-amber-50 text-amber-600' },
            { label: 'Completed', value: completed, icon: Award, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Avg Progress', value: `${avgProgress}%`, icon: BarChart3, color: 'bg-purple-50 text-purple-600' },
          ].map((s) => (
            <div key={s.label} className="bg-white rounded-xl border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-slate-500">{s.label}</span>
                <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center`}>
                  <s.icon className="w-4 h-4" />
                </div>
              </div>
              <p className="font-display text-2xl font-bold text-slate-900">{s.value}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Courses */}
          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-semibold text-slate-900">Continue Learning</h3>
              <Link href="/dashboard/my-courses" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
                View all <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {recentEnrollments.length === 0 ? (
              <div className="text-center py-10">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-500 text-sm">No courses yet</p>
                <Link href="/courses" className="mt-3 inline-flex text-sm text-brand-600 hover:underline">
                  Browse courses →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentEnrollments.map((enrollment) => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const course = enrollment.course as any;
                  return (
                    <div key={enrollment._id.toString()} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="w-12 h-12 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-5 h-5 text-brand-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate">{course?.title}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-500 rounded-full"
                              style={{ width: `${enrollment.progress}%` }}
                            />
                          </div>
                          <span className="text-xs text-slate-500 flex-shrink-0">{enrollment.progress}%</span>
                        </div>
                      </div>
                      {enrollment.status === 'completed' && (
                        <CheckCircle className="w-5 h-5 text-emerald-500 flex-shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Upcoming Assignments */}
          <div className="bg-white rounded-xl border border-slate-100 p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display font-semibold text-slate-900">Due Soon</h3>
              <Link href="/dashboard/assignments" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
                All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {pendingAssignments.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                <p className="text-sm text-slate-500">All caught up!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingAssignments.map((a) => {
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  const course = a.course as any;
                  const daysLeft = Math.ceil((new Date(a.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <div key={a._id.toString()} className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                      <p className="text-sm font-medium text-slate-800 truncate">{a.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">{course?.title}</p>
                      <span className={`mt-2 inline-flex text-xs font-medium px-2 py-0.5 rounded-full ${daysLeft <= 2 ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>
                        {daysLeft <= 0 ? 'Overdue' : `${daysLeft}d left`}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Educator dashboard
  const [myCourses, recentEnrollments] = await Promise.all([
    Course.find({ educator: user.id }).sort({ createdAt: -1 }).limit(5).lean(),
    Enrollment.find({ course: { $in: await Course.find({ educator: user.id }).distinct('_id') } })
      .populate('student', 'name')
      .populate('course', 'title')
      .sort({ enrolledAt: -1 })
      .limit(6)
      .lean(),
  ]);

  const totalStudents = await Enrollment.countDocuments({
    course: { $in: myCourses.map((c) => c._id) },
  });

  const publishedCount = myCourses.filter((c) => c.status === 'published').length;

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            Educator Dashboard 🎓
          </h2>
          <p className="text-slate-500 mt-1 text-sm">Manage your courses and track student progress</p>
        </div>
        <Link
          href="/courses/create"
          className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors"
        >
          + New Course
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total Courses', value: myCourses.length, icon: BookOpen, color: 'bg-brand-50 text-brand-600' },
          { label: 'Published', value: publishedCount, icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Total Students', value: totalStudents, icon: Users, color: 'bg-amber-50 text-amber-600' },
          { label: 'Avg Rating', value: '4.8★', icon: Star, color: 'bg-purple-50 text-purple-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm text-slate-500">{s.label}</span>
              <div className={`w-8 h-8 rounded-lg ${s.color} flex items-center justify-center`}>
                <s.icon className="w-4 h-4" />
              </div>
            </div>
            <p className="font-display text-2xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Courses */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-semibold text-slate-900">Your Courses</h3>
            <Link href="/dashboard/courses" className="text-xs text-brand-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {myCourses.length === 0 ? (
            <div className="text-center py-10">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No courses yet</p>
              <Link href="/courses/create" className="mt-3 inline-flex text-sm text-brand-600 hover:underline">
                Create your first course →
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {myCourses.map((course) => (
                <div key={course._id.toString()} className="flex items-center gap-4 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-4 h-4 text-brand-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">{course.title}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-slate-400">{course.enrollmentCount} students</span>
                      <span className="text-xs text-slate-400">{formatDuration(course.totalDuration)}</span>
                    </div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${course.status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                    {course.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Enrollments */}
        <div className="bg-white rounded-xl border border-slate-100 p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-display font-semibold text-slate-900">New Students</h3>
          </div>
          {recentEnrollments.length === 0 ? (
            <div className="text-center py-8">
              <Users className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm text-slate-500">No enrollments yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEnrollments.map((e) => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const student = e.student as any;
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                const course = e.course as any;
                return (
                  <div key={e._id.toString()} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 text-xs font-semibold flex-shrink-0">
                      {student?.name?.[0]}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{student?.name}</p>
                      <p className="text-xs text-slate-400 truncate">{course?.title}</p>
                    </div>
                    <span className="text-xs text-slate-400 flex-shrink-0 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatRelativeTime(e.enrolledAt)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
