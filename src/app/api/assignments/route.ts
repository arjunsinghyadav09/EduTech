import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connection';
import { Assignment, Submission } from '@/lib/db/models/Enrollment';
import { getAuthUser } from '@/lib/auth';
import { AssignmentSchema } from '@/lib/validations';
import { ApiResponse, IAssignment } from '@/types';

// GET /api/assignments
export async function GET(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const query: Record<string, any> = {};
    if (courseId) query.course = courseId;

    const assignments = await Assignment.find(query)
      .populate('course', 'title')
      .populate('createdBy', 'name')
      .sort({ dueDate: 1 })
      .lean();

    // For students, also get their submission status
    if (user.role === 'student') {
      const assignmentIds = assignments.map((a) => a._id);
      const submissions = await Submission.find({
        assignment: { $in: assignmentIds },
        student: user.id,
      }).select('assignment status score').lean();

      const submissionMap = new Map(submissions.map((s) => [s.assignment.toString(), s]));

      const enriched = assignments.map((a) => ({
        ...a,
        submission: submissionMap.get(a._id.toString()) || null,
      }));

      return NextResponse.json<ApiResponse>({ success: true, data: enriched });
    }

    return NextResponse.json<ApiResponse<IAssignment[]>>({ success: true, data: assignments as unknown as IAssignment[] });
  } catch (error) {
    console.error('[ASSIGNMENTS_GET]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to fetch assignments' }, { status: 500 });
  }
}

// POST /api/assignments
export async function POST(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    if (user.role === 'student') {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Only educators can create assignments' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = AssignmentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>({ success: false, error: parsed.error.errors[0].message }, { status: 400 });
    }

    await connectToDatabase();

    const assignment = await Assignment.create({
      ...parsed.data,
      course: parsed.data.courseId,
      createdBy: user.id,
    });

    return NextResponse.json<ApiResponse<IAssignment>>(
      { success: true, data: assignment as unknown as IAssignment, message: 'Assignment created' },
      { status: 201 }
    );
  } catch (error) {
    console.error('[ASSIGNMENTS_POST]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to create assignment' }, { status: 500 });
  }
}
