import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db/connection';
import { Course } from '@/lib/db/models/Course';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { redirect } from 'next/navigation';
import { Users, TrendingUp, CheckCircle, BookOpen } from 'lucide-react';
import { formatDate, formatRelativeTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function StudentsPage() {
  const user = await getAuthUser();
  if (!user || user.role === 'student') redirect('/dashboard');

  await connectToDatabase();

  const myCourses = await Course.find({ educator: user.id }).select('_id title').lean();
  const courseIds = myCourses.map((c) => c._id);

  const enrollments = await Enrollment.find({ course: { $in: courseIds } })
    .populate('student', 'name email avatar')
    .populate('course', 'title')
    .sort({ enrolledAt: -1 })
    .lean();

  // Group by student
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const studentMap = new Map<string, { student: any; enrollments: typeof enrollments }>();
  for (const enrollment of enrollments) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const s = enrollment.student as any;
    const sid = s?._id?.toString();
    if (!sid) continue;
    if (!studentMap.has(sid)) {
      studentMap.set(sid, { student: s, enrollments: [] });
    }
    studentMap.get(sid)!.enrollments.push(enrollment);
  }

  const students = Array.from(studentMap.values());
  const totalCompleted = enrollments.filter((e) => e.status === 'completed').length;
  const avgProgress = enrollments.length > 0
    ? Math.round(enrollments.reduce((s, e) => s + e.progress, 0) / enrollments.length)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-slate-900">Students</h2>
        <p className="text-slate-500 text-sm mt-1">{students.length} unique students across your courses</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Total Students', value: students.length, icon: Users, color: 'bg-brand-50 text-brand-600' },
          { label: 'Enrollments', value: enrollments.length, icon: BookOpen, color: 'bg-purple-50 text-purple-600' },
          { label: 'Completions', value: totalCompleted, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Avg Progress', value: `${avgProgress}%`, icon: TrendingUp, color: 'bg-amber-50 text-amber-600' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-xl border border-slate-100 p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs text-slate-500">{s.label}</span>
              <div className={`w-7 h-7 rounded-lg ${s.color} flex items-center justify-center`}>
                <s.icon className="w-3.5 h-3.5" />
              </div>
            </div>
            <p className="font-display text-xl font-bold text-slate-900">{s.value}</p>
          </div>
        ))}
      </div>

      {enrollments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No students enrolled yet</p>
          <p className="text-slate-400 text-xs mt-1">Publish a course to start getting students</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h3 className="font-semibold text-slate-800 text-sm">All Students</h3>
          </div>
          <div className="divide-y divide-slate-50">
            {students.map(({ student, enrollments: studentEnrollments }) => {
              const completed = studentEnrollments.filter((e) => e.status === 'completed').length;
              const avgProg = Math.round(studentEnrollments.reduce((s, e) => s + e.progress, 0) / studentEnrollments.length);
              const lastSeen = studentEnrollments.reduce((latest, e) =>
                new Date(e.lastAccessedAt) > new Date(latest.lastAccessedAt) ? e : latest
              );

              return (
                <div key={student._id.toString()} className="px-6 py-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                  <div className="w-10 h-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 font-semibold text-sm flex-shrink-0">
                    {student.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-800">{student.name}</p>
                    <p className="text-xs text-slate-400">{student.email}</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-6 text-xs text-slate-500">
                    <span>{studentEnrollments.length} course{studentEnrollments.length !== 1 ? 's' : ''}</span>
                    <span className="text-emerald-600">{completed} completed</span>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div className="h-full bg-brand-500 rounded-full" style={{ width: `${avgProg}%` }} />
                      </div>
                      <span>{avgProg}%</span>
                    </div>
                  </div>
                  <span className="hidden lg:block text-xs text-slate-400 flex-shrink-0">
                    {formatRelativeTime(lastSeen.lastAccessedAt)}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
