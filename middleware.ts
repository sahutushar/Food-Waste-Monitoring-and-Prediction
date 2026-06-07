import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

const isPublic = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)',
  '/admin-auth(.*)',
  '/admin-callback(.*)',
  '/api/webhook(.*)',
  '/api/ml-health(.*)',
  '/api/admin/verify-secret',
  '/api/admin/login',
  '/api/admin/register',
  '/api/vision',
]);

const isAdminRoute = createRouteMatcher(['/admin(.*)', '/api/admin/reset(.*)', '/api/admin/me(.*)']);

export default clerkMiddleware(async (auth, req) => {
  if (isPublic(req)) return;

  // Allow admin routes if admin_session cookie is present
  if (isAdminRoute(req)) {
    const adminSession = req.cookies.get('admin_session');
    if (adminSession?.value) return;
    // No cookie → redirect to admin login
    return NextResponse.redirect(new URL('/admin-auth/login', req.url));
  }

  const { userId } = await auth();
  if (!userId) {
    return NextResponse.redirect(new URL('/sign-in', req.url));
  }
});

export const config = {
  matcher: ['/((?!.+\\.[\\w]+$|_next).*)', '/', '/(api|trpc)(.*)'],
};
