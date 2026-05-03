import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, TOKEN_COOKIE } from '@/lib/auth';

// Protected routes configuration
const PROTECTED_ROUTES = ['/dashboard', '/courses/create', '/courses/edit', '/profile'];
const AUTH_ROUTES = ['/auth/login', '/auth/register'];
const EDUCATOR_ROUTES = ['/dashboard/courses', '/courses/create'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(TOKEN_COOKIE)?.value;

  const isProtectedRoute = PROTECTED_ROUTES.some((route) => pathname.startsWith(route));
  const isAuthRoute = AUTH_ROUTES.some((route) => pathname.startsWith(route));

  // Verify token if present
  const user = token ? await verifyToken(token) : null;

  // Redirect unauthenticated users away from protected routes
  if (isProtectedRoute && !user) {
    const loginUrl = new URL('/auth/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Redirect authenticated users away from auth routes
  if (isAuthRoute && user) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Role-based access control for educator routes
  if (EDUCATOR_ROUTES.some((r) => pathname.startsWith(r)) && user?.role === 'student') {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // Add user info to headers for use in server components
  const response = NextResponse.next();
  if (user) {
    response.headers.set('x-user-id', user.id);
    response.headers.set('x-user-role', user.role);
  }

  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
};
