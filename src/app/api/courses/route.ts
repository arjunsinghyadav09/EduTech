import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connection';
import { Course } from '@/lib/db/models/Course';
import { getAuthUser } from '@/lib/auth';
import { CourseSchema } from '@/lib/validations';
import { ApiResponse, PaginatedResponse, ICourse } from '@/types';

// GET /api/courses - List courses with filtering, search, pagination
export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = Math.min(parseInt(searchParams.get('limit') || '12'), 50);
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const level = searchParams.get('level') || '';
    const educatorId = searchParams.get('educatorId') || '';
    const status = searchParams.get('status') || 'published';

    // Build query
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};

    if (status !== 'all') query.status = status;
    if (category) query.category = category;
    if (level) query.level = level;
    if (educatorId) query.educator = educatorId;

    if (search) {
      query.$text = { $search: search };
    }

    const skip = (page - 1) * limit;

    const [courses, total] = await Promise.all([
      Course.find(query)
        .populate('educator', 'name avatar')
        .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Course.countDocuments(query),
    ]);

    return NextResponse.json<ApiResponse<PaginatedResponse<ICourse>>>({
      success: true,
      data: {
        data: courses as unknown as ICourse[],
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('[COURSES_GET]', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

// POST /api/courses - Create a new course (Educators only)
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'educator' && user.role !== 'admin') {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Only educators can create courses' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const parsed = CourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const course = await Course.create({
      ...parsed.data,
      educator: user.id,
    });

    const populated = await course.populate('educator', 'name avatar');

    return NextResponse.json<ApiResponse<ICourse>>(
      { success: true, data: populated as unknown as ICourse, message: 'Course created successfully' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[COURSES_POST]', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Failed to create course' },
      { status: 500 }
    );
  }
}
