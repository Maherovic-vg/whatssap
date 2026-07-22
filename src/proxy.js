import { NextResponse } from 'next/server';

export function proxy(request) {
  // Check if the user is trying to access the dashboard
  if (request.nextUrl.pathname.startsWith('/dashboard')) {
    // Check for the auth_token cookie
    const token = request.cookies.get('auth_token')?.value;

    // If no token exists, redirect to login
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Allow the request to continue
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
