import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connection';
import { Enrollment } from '@/lib/db/models/Enrollment';
import { Course } from '@/lib/db/models/Course';
import { getAuthUser } from '@/lib/auth';
import { ApiResponse } from '@/types';

type Params = { params: Promise<{ id: string }> };

// PATCH /api/enrollments/[id]/progress - Update module progress
export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const user = await getAuthUser();
    if (!user) return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const { moduleId, completed } = await request.json();

    await connectToDatabase();

    const enrollment = await Enrollment.findById(id);
    if (!enrollment) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Enrollment not found' }, { status: 404 });
    }

    if (enrollment.student.toString() !== user.id) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    // Update completed modules list
    if (completed) {
      if (!enrollment.completedModules.some((m) => m.toString() === moduleId)) {
        enrollment.completedModules.push(moduleId);
      }
    } else {
      enrollment.completedModules = enrollment.completedModules.filter(
        (m) => m.toString() !== moduleId
      );
    }

    // Recalculate progress
    const course = await Course.findById(enrollment.course).select('modules');
    const totalModules = course?.modules?.length || 1;
    enrollment.progress = Math.round((enrollment.completedModules.length / totalModules) * 100);
    enrollment.lastAccessedAt = new Date();

    if (enrollment.progress === 100) {
      enrollment.status = 'completed';
      enrollment.completedAt = new Date();
    }

    await enrollment.save();

    return NextResponse.json<ApiResponse>({
      success: true,
      data: { progress: enrollment.progress, status: enrollment.status },
      message: 'Progress updated',
    });
  } catch (error) {
    console.error('[ENROLLMENT_PROGRESS]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Failed to update progress' }, { status: 500 });
  }
}
