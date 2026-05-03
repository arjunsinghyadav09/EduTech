import { NextResponse } from 'next/server';
import { clearAuthCookie } from '@/lib/auth';
import { ApiResponse } from '@/types';

export async function POST() {
  await clearAuthCookie();
  return NextResponse.json<ApiResponse>({ success: true, message: 'Logged out successfully' });
}
