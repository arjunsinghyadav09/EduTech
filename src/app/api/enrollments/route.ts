import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connection';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { Course } from '@/lib/db/models/Course';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse, IEnrollment } from '@/types';

// GET /api/enrollments - Get enrollments (student: own, educator: their courses)
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    const status = searchParams.get('status');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};

    if (user.role === 'student') {
      query.student = user.id;
    } else if (user.role === 'educator') {
      // Get all courses by this educator first
      const courses = await Course.find({ educator: user.id }).select('_id');
      query.course = { $in: courses.map((c) => c._id) };
    }

    if (courseId) query.course = courseId;
    if (status) query.status = status;

    const enrollments = await Enrollment.find(query)
      .populate('course', 'title thumbnail category level totalDuration')
      .populate('student', 'name avatar email')
      .sort({ lastAccessedAt: -1 })
      .lean();

    return NextResponse.json<ApiResponse<IEnrollment[]>>({
      success: true,
      data: enrollments as unknown as IEnrollment[],
    });
  } catch (error) {
    console.error('[ENROLLMENTS_GET]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch enrollments' }, { status: 500 });
  }
}

// POST /api/enrollments - Enroll in a course
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'student') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Only students can enroll' }, { status: 403 });
    }

    const { courseId } = await request.json();
    if (!courseId) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Course ID is required' }, { status: 400 });
    }

    await connectToDatabase();

    // Check course exists and is published
    const course = await Course.findOne({ _id: courseId, status: 'published' });
    if (!course) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Course not found or not available' }, { status: 404 });
    }

    // Check if already enrolled
    const existing = await Enrollment.findOne({ student: user.id, course: courseId });
    if (existing) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Already enrolled in this course' }, { status: 409 });
    }

    const enrollment = await Enrollment.create({ student: user.id, course: courseId });

    // Increment enrollment count
    await Course.findByIdAndUpdate(courseId, { $inc: { enrollmentCount: 1 } });

    return NextResponse.json<ApiResponse<IEnrollment>>(
      { success: true, data: enrollment as unknown as IEnrollment, message: 'Enrolled successfully!' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[ENROLLMENTS_POST]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to enroll' }, { status: 500 });
  }
}
