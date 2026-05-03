import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connection';
import { Course } from '@/lib/db/models/Course';
import { getAuthUser } from '@/lib/auth';
import { UpdateCourseSchema } from '@/lib/validations';
import { ApiResponse, ICourse } from '@/types';

type Params = { params: Promise<{ id: string }> };

// GET /api/courses/[id]
export async function GET(_req: NextRequest, { params }: Params) {
  try {
    const { id } = await params;
    await connectToDatabase();

    const course = await Course.findById(id)
      .populate('educator', 'name avatar bio')
      .lean();

    if (!course) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Course not found' },
        { status: 404 }
      );
    }

    return NextResponse.json<ApiResponse<ICourse>>({
      success: true,
      data: course as unknown as ICourse,
    });
  } catch (error) {
    console.error('[COURSE_GET]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch course' }, { status: 500 });
  }
}

// PUT /api/courses/[id]
export async function PUT(request: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    await connectToDatabase();

    const course = await Course.findById(id);
    if (!course) return NextResponse.json<ApiResponse>({ success: false, error: 'Course not found' }, { status: 404 });

    // Only educator who owns the course or admin can update
    if (course.educator.toString() !== user.id && user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = UpdateCourseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const updated = await Course.findByIdAndUpdate(
      id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    ).populate('educator', 'name avatar');

    return NextResponse.json<ApiResponse<ICourse>>({
      success: true,
      data: updated as unknown as ICourse,
      message: 'Course updated successfully',
    });
  } catch (error) {
    console.error('[COURSE_PUT]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to update course' }, { status: 500 });
  }
}

// DELETE /api/courses/[id]
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    await connectToDatabase();

    const course = await Course.findById(id);
    if (!course) return NextResponse.json<ApiResponse>({ success: false, error: 'Course not found' }, { status: 404 });

    if (course.educator.toString() !== user.id && user.role !== 'admin') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    // Soft-delete: archive instead of removing
    await Course.findByIdAndUpdate(id, { status: 'archived' });

    return NextResponse.json<ApiResponse>({
      success: true,
      message: 'Course archived successfully',
    });
  } catch (error) {
    console.error('[COURSE_DELETE]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to delete course' }, { status: 500 });
  }
}
