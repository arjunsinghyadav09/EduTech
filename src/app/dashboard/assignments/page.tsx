import { getAuthUser } from '@/lib/auth';
import { connectToDatabase } from '@/lib/db/connection';
import { Assignment, Submission } from '@/lib/db/models/Enrollment';
import { Course } from '@/lib/db/models/Course';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { formatDate } from '@/lib/utils';
import { ClipboardList, Plus, Clock, CheckCircle, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import CreateAssignmentButton from '@/components/dashboard/CreateAssignmentButton';

export const dynamic = 'force-dynamic';

export default async function AssignmentsPage() {
  const user = await getAuthUser();
  if (!user) return null;

  await connectToDatabase();

  if (user.role === 'student') {
    // Get enrolled courses
    const enrollments = await Enrollment.find({ student: user.id }).select('course').lean();
    const courseIds = enrollments.map((e) => e.course);

    const assignments = await Assignment.find({ course: { $in: courseIds } })
      .populate('course', 'title')
      .sort({ dueDate: 1 })
      .lean();

    const submissions = await Submission.find({
      assignment: { $in: assignments.map((a) => a._id) },
      student: user.id,
    }).select('assignment status score').lean();

    const submissionMap = new Map(submissions.map((s) => [s.assignment.toString(), s]));

    const now = new Date();
    const upcoming = assignments.filter((a) => new Date(a.dueDate) >= now);
    const past = assignments.filter((a) => new Date(a.dueDate) < now);

    return (
      <div className="space-y-8">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Assignments</h2>
          <p className="text-slate-500 text-sm mt-1">{upcoming.length} upcoming</p>
        </div>

        {assignments.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
            <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 text-sm">No assignments yet</p>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <section>
                <h3 className="font-display font-semibold text-slate-800 mb-4">Upcoming</h3>
                <div className="space-y-3">
                  {upcoming.map((a) => {
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    const course = a.course as any;
                    const submission = submissionMap.get(a._id.toString());
                    const daysLeft = Math.ceil((new Date(a.dueDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

                    return (
                      <div key={a._id.toString()} className="bg-white rounded-xl border border-slate-100 p-5 flex items-start gap-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${submission?.status === 'graded' ? 'bg-emerald-100' : submission?.status === 'submitted' ? 'bg-brand-100' : 'bg-amber-100'}`}>
                          {submission?.status === 'graded' ? (
                            <CheckCircle className="w-5 h-5 text-emerald-600" />
                          ) : submission?.status === 'submitted' ? (
                            <Clock className="w-5 h-5 text-brand-600" />
                          ) : (
                            <ClipboardList className="w-5 h-5 text-amber-600" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-4">
                            <div>
                              <p className="font-medium text-slate-800 text-sm">{a.title}</p>
                              <p className="text-xs text-slate-400 mt-0.5">{course?.title}</p>
                            </div>
                            {submission?.score !== undefined && (
                              <span className="text-sm font-semibold text-emerald-600 flex-shrink-0">
                                {submission.score}/{a.maxScore}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-600 mt-2 line-clamp-2">{a.description}</p>
                          <div className="flex items-center gap-3 mt-3">
                            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${daysLeft <= 2 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                              Due {formatDate(a.dueDate)} ({daysLeft}d)
                            </span>
                            <span className="text-xs text-slate-400">Max: {a.maxScore} pts</span>
                            {!submission && (
                              <span className="text-xs text-amber-600 font-medium">Not submitted</span>
                            )}
                          </div>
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

  // Educator view
  const myCourses = await Course.find({ educator: user.id }).select('_id title').lean();
  const assignments = await Assignment.find({ course: { $in: myCourses.map((c) => c._id) } })
    .populate('course', 'title')
    .sort({ dueDate: 1 })
    .lean();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Assignments</h2>
          <p className="text-slate-500 text-sm mt-1">{assignments.length} created</p>
        </div>
        <CreateAssignmentButton
          courses={myCourses.map((c) => ({ id: c._id.toString(), title: c.title }))}
        />
      </div>

      {assignments.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <ClipboardList className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 text-sm">No assignments created yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {assignments.map((a) => {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const course = a.course as any;
            const isPast = new Date(a.dueDate) < new Date();
            return (
              <div key={a._id.toString()} className="bg-white rounded-xl border border-slate-100 p-5 flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isPast ? 'bg-slate-100' : 'bg-brand-100'}`}>
                  <ClipboardList className={`w-5 h-5 ${isPast ? 'text-slate-500' : 'text-brand-600'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-800 text-sm">{a.title}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{course?.title}</p>
                </div>
                <div className="flex items-center gap-4 text-xs text-slate-500 flex-shrink-0">
                  <span>Max: {a.maxScore} pts</span>
                  <span className={isPast ? 'text-slate-400' : 'text-amber-600 font-medium'}>
                    Due {formatDate(a.dueDate)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
