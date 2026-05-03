import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/connection';
import { User } from '@/lib/db/models/User';
import { getAuthUser, signToken, setAuthCookie } from '@/lib/auth';
import { UpdateProfileSchema } from '@/lib/validations';
import { ApiResponse, AuthUser } from '@/types';

// GET /api/auth/me - Get current user
export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }
    return NextResponse.json<ApiResponse<AuthUser>>({ success: true, data: user });
  } catch (error) {
    console.error('[AUTH_ME]', error);
    return NextResponse.json<ApiResponse>(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PATCH /api/auth/me - Update profile
export async function PATCH(request: NextRequest) {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    const body = await request.json();
    const parsed = UpdateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json<ApiResponse>(
        { success: false, error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }
    await connectToDatabase();
    const updated = await User.findByIdAndUpdate(
      user.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    );
    if (!updated) {
      return NextResponse.json<ApiResponse>({ success: false, error: 'User not found' }, { status: 404 });
    }
    const authUser: AuthUser = {
      id: updated._id.toString(),
      name: updated.name,
      email: updated.email,
      role: updated.role,
      avatar: updated.avatar,
    };
    const token = await signToken(authUser);
    await setAuthCookie(token);
    return NextResponse.json<ApiResponse<AuthUser>>({ success: true, data: authUser, message: 'Profile updated' });
  } catch (error) {
    console.error('[AUTH_ME_PATCH]', error);
    return NextResponse.json<ApiResponse>({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
