import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db/connection';
import { Course } from '@/lib/db/models/Course';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import { PlusCircle, BookOpen, Users, Edit, Eye, Archive } from 'lucide-react';
import { formatDuration, formatCurrency } from '@/lib/utils';
import CourseActionsMenu from '@/components/courses/CourseActionsMenu';

export const dynamic = 'force-dynamic';

export default async function EducatorCoursesPage() {
  const user = await getAuthUser();
  if (!user || user.role === 'student') redirect('/dashboard');

  await connectToDatabase();

  const courses = await Course.find({ educator: user.id })
    .sort({ createdAt: -1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">My Courses</h2>
          <p className="text-slate-500 text-sm mt-1">{courses.length} courses created</p>
        </div>
        <Link
          href="/courses/create"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors shadow-sm"
        >
          <PlusCircle className="w-4 h-4" /> New Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-slate-100">
          <BookOpen className="w-12 h-12 text-slate-300 mx-auto mb-4" />
          <h3 className="font-semibold text-slate-700 mb-2">No courses yet</h3>
          <p className="text-slate-400 text-sm mb-6">Create your first course and start teaching</p>
          <Link href="/courses/create" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-600 text-white text-sm font-medium hover:bg-brand-700 transition-colors">
            <PlusCircle className="w-4 h-4" /> Create Course
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Course</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden md:table-cell">Students</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden lg:table-cell">Duration</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider hidden sm:table-cell">Price</th>
                <th className="text-left px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {courses.map((course) => (
                <tr key={course._id.toString()} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="w-4 h-4 text-brand-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 truncate max-w-[200px]">{course.title}</p>
                        <p className="text-xs text-slate-400">{course.category} · {course.level}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <div className="flex items-center gap-1.5 text-sm text-slate-600">
                      <Users className="w-3.5 h-3.5 text-slate-400" />
                      {course.enrollmentCount}
                    </div>
                  </td>
                  <td className="px-6 py-4 hidden lg:table-cell text-sm text-slate-600">
                    {formatDuration(course.totalDuration)}
                  </td>
                  <td className="px-6 py-4 hidden sm:table-cell text-sm font-medium text-slate-700">
                    {formatCurrency(course.price)}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`badge text-xs font-medium ${
                      course.status === 'published'
                        ? 'bg-emerald-100 text-emerald-700'
                        : course.status === 'draft'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {course.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2 justify-end">
                      <Link
                        href={`/courses/${course._id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
                        title="Preview"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/courses/edit/${course._id}`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors"
                        title="Edit"
                      >
                        <Edit className="w-4 h-4" />
                      </Link>
                      <CourseActionsMenu courseId={course._id.toString()} currentStatus={course.status} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
