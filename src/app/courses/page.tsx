import { Suspense } from 'react';
import { connectToDatabase } from '@/lib/db/connection';
import { Course } from '@/lib/db/models/Course';
import { getAuthUser } from '@/lib/auth';
import { Enrollment } from '@/lib/db/models/Enrollment';
import CourseCard from '@/components/courses/CourseCard';
import CoursesFilters from '@/components/courses/CoursesFilters';
import { ICourse } from '@/types';
import { Search, Filter } from 'lucide-react';

export const dynamic = 'force-dynamic';

interface SearchParams {
  search?: string;
  category?: string;
  level?: string;
  page?: string;
}

async function CoursesList({ searchParams }: { searchParams: SearchParams }) {
  await connectToDatabase();
  const user = await getAuthUser();

  const { search, category, level, page = '1' } = searchParams;
  const pageNum = parseInt(page);
  const limit = 12;
  const skip = (pageNum - 1) * limit;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const query: Record<string, any> = { status: 'published' };
  if (category) query.category = category;
  if (level) query.level = level;
  if (search) query.$text = { $search: search };

  const [courses, total] = await Promise.all([
    Course.find(query)
      .populate('educator', 'name avatar')
      .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Course.countDocuments(query),
  ]);

  // Get user enrollments to mark enrolled courses
  let enrolledCourseIds: Set<string> = new Set();
  if (user?.role === 'student') {
    const enrollments = await Enrollment.find({ student: user.id }).select('course').lean();
    enrolledCourseIds = new Set(enrollments.map((e) => e.course.toString()));
  }

  const totalPages = Math.ceil(total / limit);

  if (courses.length === 0) {
    return (
      <div className="text-center py-16">
        <Search className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-600 font-medium">No courses found</p>
        <p className="text-slate-400 text-sm mt-1">Try adjusting your filters</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-slate-500 mb-5">{total} course{total !== 1 ? 's' : ''} found</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {courses.map((course) => (
          <CourseCard
            key={course._id.toString()}
            course={course as unknown as ICourse}
            enrolled={enrolledCourseIds.has(course._id.toString())}
            showActions
          />
        ))}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-10">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <a
              key={p}
              href={`?${new URLSearchParams({ ...searchParams, page: p.toString() })}`}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-medium transition-colors ${
                p === pageNum
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {p}
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default async function CoursesPage({ searchParams }: { searchParams: SearchParams }) {
  const resolvedParams = await searchParams;
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="font-display text-3xl font-bold text-slate-900 mb-1">Explore Courses</h1>
          <p className="text-slate-500">Discover skills to advance your career</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters */}
          <aside className="w-full lg:w-56 flex-shrink-0">
            <div className="bg-white rounded-xl border border-slate-100 p-5 sticky top-4">
              <div className="flex items-center gap-2 mb-5">
                <Filter className="w-4 h-4 text-slate-500" />
                <span className="font-semibold text-slate-800 text-sm">Filters</span>
              </div>
              <CoursesFilters currentFilters={resolvedParams} />
            </div>
          </aside>

          {/* Courses Grid */}
          <main className="flex-1 min-w-0">
            <Suspense fallback={<CoursesGridSkeleton />}>
              <CoursesList searchParams={resolvedParams} />
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}

function CoursesGridSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="h-44 shimmer" />
          <div className="p-5 space-y-3">
            <div className="h-3 w-1/3 shimmer rounded" />
            <div className="h-4 w-full shimmer rounded" />
            <div className="h-3 w-2/3 shimmer rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}
